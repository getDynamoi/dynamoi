import {
	type CallToolResult,
	McpServer,
	type ServerContext,
} from "@modelcontextprotocol/server";
import * as Cause from "effect/Cause";
import * as Clock from "effect/Clock";
import type * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import { DYNAMOI_BETTER_AUTH_MCP_SCOPES } from "../../auth/protected-resource.js";
import {
	DYNAMOI_ABOUT_DIRECTORY_MARKDOWN,
	DYNAMOI_ABOUT_MARKDOWN,
	DYNAMOI_ABOUT_RESOURCE,
	registerSmartLinkThemePreviewResource,
} from "../../schemas.js";
import type { ResultEnvelope, UpdateCampaignData } from "../../types.js";
import { DYNAMOI_MCP_VERSION } from "../../version.js";
import {
	type McpHostFailure,
	type McpHostRunner,
	mcpHostCause,
	runMcpHostEffect,
} from "../effect-boundary.entrypoint.js";
import { getDynamoiSkillsExtension } from "../embedded-skills.entrypoint.js";
import {
	DYNAMOI_CHATGPT_APP_INSTRUCTIONS,
	DYNAMOI_MCP_INSTRUCTIONS,
} from "../instructions";
import { registerDynamoiPrompts } from "../prompts";
import { invokeMcpAdapter } from "../sdk.adapter.js";
import {
	requestUrlElicitation,
	resumeUrlElicitation,
	type UrlElicitationOptions,
} from "../url-elicitation.js";
import { registerWorkspaceResource } from "../workspace/resource";
import {
	buildValidatedTextResult,
	DEFAULT_OBSERVER_TIMEOUT_MS,
	NativeToolOutput,
	runObserverBounded,
	snapshotForObserver,
	type ToolObservation,
} from "./envelope-observer.js";
import {
	buildAdvertisedToolsList,
	cachedMcpWireSchema,
	type CatalogToolName,
	DYNAMOI_CACHE_HINTS,
	getCachedToolCatalog,
	MUTATING_TOOL_NAMES,
	selectToolEntriesToRegister,
} from "./tool-catalog.js";

import { FAN_PREVIEW, type FanPreview, object } from "../workspace/data.js";

import { WorkspaceFanPreview } from "../workspace/tool.js";

type AdapterEnvelope =
	ResultEnvelope<unknown> | ResultEnvelope<UpdateCampaignData>;

export type ServerSetupOptions<Adapter> = {
	authorizeToolCall?:
		((toolName: string) => CallToolResult | undefined) | undefined;
	observerTimeoutMs?: number | undefined;
	oauthScopes?: readonly string[] | undefined;
	registeredToolNames?: readonly string[] | undefined;
	urlElicitation?: UrlElicitationOptions | undefined;
	toolProfile?: "full" | "directory" | undefined;
	uiDomain?: string | undefined;
	websiteUrl?: string | undefined;
	adapter: Adapter;
	native?: boolean;
	onToolCall?:
		| ((input: ToolObservation) => Effect.Effect<void, McpHostFailure>)
		| undefined;
	hostRunner?: McpHostRunner | undefined;
};

export function createConfiguredMcpServer<Id, Adapter>(
	options: ServerSetupOptions<Adapter>,
	adapterService: Context.Service<Id, Adapter>,
	dispatchers: Readonly<
		Record<
			CatalogToolName,
			(
				adapter: Adapter,
				input: unknown,
				toolProfile?: "full" | "directory",
			) => Promise<AdapterEnvelope> | Effect.Effect<AdapterEnvelope, Error>
		>
	>,
	registerHostResources: (
		server: McpServer,
		adapter: Adapter,
		hostRunner: McpHostRunner,
	) => void,
): McpServer {
	const hostRunner = options.hostRunner ?? runMcpHostEffect;
	const adapterLayer = Layer.succeed(adapterService, options.adapter);
	const observer = options.onToolCall;
	const observerTimeoutMs =
		options.observerTimeoutMs ?? DEFAULT_OBSERVER_TIMEOUT_MS;
	const observe = (input: ToolObservation) =>
		observer
			? runObserverBounded(() => observer(input), observerTimeoutMs)
			: Effect.void;
	const toolProfile = options.toolProfile ?? "directory";
	const urlElicitation =
		toolProfile === "full" ? options.urlElicitation : undefined;
	const server = new McpServer(
		{
			name: "dynamoi",
			version: DYNAMOI_MCP_VERSION,
			websiteUrl: options.websiteUrl ?? "https://dynamoi.com",
		},
		{
			cacheHints: DYNAMOI_CACHE_HINTS,
			// Every request builds a fresh server, so lists never change mid-connection.
			capabilities: {
				resources: { listChanged: false },
				tools: { listChanged: false },
				...(toolProfile === "full" ? { prompts: { listChanged: false } } : {}),
			},
			extensions: [getDynamoiSkillsExtension(toolProfile)],
			instructions:
				toolProfile === "directory"
					? DYNAMOI_CHATGPT_APP_INSTRUCTIONS
					: DYNAMOI_MCP_INSTRUCTIONS,
			maxToolInputElements: 10000,
			...(urlElicitation
				? { requestState: { verify: urlElicitation.requestState.verify } }
				: {}),
		},
	);
	const oauthScopes = options.oauthScopes ?? DYNAMOI_BETTER_AUTH_MCP_SCOPES;
	const catalogCacheKey = `${toolProfile}\0${oauthScopes.join("\0")}`;
	const catalog = getCachedToolCatalog(
		toolProfile,
		oauthScopes,
		catalogCacheKey,
	);
	const entriesToRegister = selectToolEntriesToRegister(
		catalog,
		options.registeredToolNames,
	);
	for (const {
		annotations,
		def,
		meta,
		outputSchema,
		title,
	} of entriesToRegister) {
		const dispatcher = dispatchers[def.name];
		const call = Effect.fn("Mcp.callTool")(function* (
			input: unknown,
			ctx: ServerContext,
		) {
			const denied = options.authorizeToolCall?.(def.name);
			if (denied) return denied;
			// Round 2 answers from sealed state without dispatching the tool.
			const resumed = urlElicitation
				? resumeUrlElicitation(def.name, ctx, urlElicitation)
				: undefined;
			if (resumed) return resumed;
			const adapter = yield* adapterService;
			const startedAt = yield* Clock.currentTimeMillis;
			return yield* Effect.gen(function* () {
				const preview: { value?: FanPreview } = {};
				let checked: ReturnType<typeof buildValidatedTextResult> | undefined;
				const finalize = (envelope: unknown) => {
					if (checked && checked.structuredContent === envelope) return checked;
					checked = buildValidatedTextResult(
						{ envelope, outputSchema, toolName: def.name },
						MUTATING_TOOL_NAMES,
					);
					return checked;
				};
				const operation = invokeMcpAdapter<AdapterEnvelope, Error>(() =>
					dispatcher(adapter, input, toolProfile),
				).pipe(Effect.provideService(NativeToolOutput, finalize));
				const envelope = yield* def.name === "dynamoi_get_smart_link" &&
				ctx.mcpReq._meta?.[FAN_PREVIEW] === true
					? Effect.provideService(operation, WorkspaceFanPreview, (value) => {
							preview.value = value;
						})
					: operation;
				const finalized = finalize(envelope);
				yield* observe({
					durationMs: (yield* Clock.currentTimeMillis) - startedAt,
					result: snapshotForObserver(finalized.structuredContent),
					toolName: def.name,
				});
				const elicited = urlElicitation
					? yield* requestUrlElicitation({
							ctx,
							finalized,
							options: urlElicitation,
							toolName: def.name,
						})
					: undefined;
				const data = object(finalized.structuredContent["data"]);
				if (
					preview.value &&
					finalized.structuredContent["status"] === "success" &&
					data["id"] === preview.value.id &&
					data["artistId"] === preview.value.artistId
				) {
					return { ...finalized, _meta: { [FAN_PREVIEW]: preview.value } };
				}
				return elicited ?? finalized;
			}).pipe(
				Effect.tapCause((cause) =>
					Cause.hasInterruptsOnly(cause)
						? Effect.void
						: Effect.gen(function* () {
								yield* observe({
									durationMs: (yield* Clock.currentTimeMillis) - startedAt,
									error: snapshotForObserver(mcpHostCause(cause)),
									toolName: def.name,
								});
							}),
				),
			);
		});
		server.registerTool(
			def.name,
			{
				_meta: meta,
				annotations,
				description: def.description,
				inputSchema: cachedMcpWireSchema(def.schema),
				// The native callback already validates and tools/list is served below.
				...(options.native
					? {}
					: { outputSchema: cachedMcpWireSchema(outputSchema) }),
				title,
			},
			(input: unknown, ctx: ServerContext) =>
				hostRunner(
					Effect.provide(call(input, ctx), adapterLayer),
					ctx.mcpReq.signal,
				),
		);
	}
	// OpenAI reads per-tool auth from a top-level `securitySchemes` field that
	// the SDK's generated list omits, so this server advertises the final tool
	// shape itself. Both eras and both response modes serve the same list.
	server.server.removeRequestHandler("tools/list");
	server.server.setRequestHandler("tools/list", () =>
		buildAdvertisedToolsList(catalog, catalogCacheKey),
	);
	server.registerResource(
		DYNAMOI_ABOUT_RESOURCE.name,
		DYNAMOI_ABOUT_RESOURCE.uri,
		{
			cacheHint: { cacheScope: "public", ttlMs: 60 * 60 * 1000 },
			description: DYNAMOI_ABOUT_RESOURCE.description,
			mimeType: DYNAMOI_ABOUT_RESOURCE.mimeType,
			title: DYNAMOI_ABOUT_RESOURCE.title,
		},
		(uri) => ({
			contents: [
				{
					mimeType: DYNAMOI_ABOUT_RESOURCE.mimeType,
					text:
						toolProfile === "directory"
							? DYNAMOI_ABOUT_DIRECTORY_MARKDOWN
							: DYNAMOI_ABOUT_MARKDOWN,
					uri: uri.href,
				},
			],
		}),
	);
	registerSmartLinkThemePreviewResource(server, options.uiDomain);
	registerWorkspaceResource(server, options.uiDomain);
	if (toolProfile === "full") {
		registerDynamoiPrompts(server);
		registerHostResources(server, options.adapter, hostRunner);
	}
	return server;
}
