import type { McpServer } from "@modelcontextprotocol/server";
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import * as Stream from "effect/Stream";
import {
	McpHostFailure,
	runMcpHostEffect,
} from "../effect-boundary.entrypoint.js";
import { failureText } from "../../failure-text.js";
import { Base64 } from "effect/encoding";
import { WORKSPACE_STYLE } from "./style";
import { WORKSPACE_SCRIPT_GZIP } from "./workspace-script.generated";

const WORKSPACE_RESOURCE_URI = "ui://dynamoi/artist-workspace-v1.html";
export const WORKSPACE_METADATA = {
	"openai/ui": { entrypoints: [{ type: "global" }, { type: "thread" }] },
	ui: { resourceUri: WORKSPACE_RESOURCE_URI },
} as const;

class WorkspaceAssetError extends Schema.TaggedError<
	WorkspaceAssetError,
	{ readonly brand: unique symbol }
>()("WorkspaceAssetError", { cause: Schema.Unknown }) {
	override get message() {
		return `Workspace asset could not be prepared: ${failureText(this.cause)}`;
	}
}

const streamFailure = (cause: unknown) => new WorkspaceAssetError({ cause });

// Cache only the resolved immutable asset, never a request-bound stream or Promise.
let workspaceScript: string | undefined;
const workspaceHtml = Effect.fn("Workspace.html")(function* () {
	if (workspaceScript === undefined) {
		const bytes = yield* Effect.fromResult(
			Base64.decode(WORKSPACE_SCRIPT_GZIP),
		).pipe(
			Effect.mapError(() =>
				streamFailure(
					new DOMException(
						"The string contains invalid characters.",
						"InvalidCharacterError",
					),
				),
			),
		);
		const readable = yield* Effect.try({
			try: () =>
				new Blob([new Uint8Array(bytes)])
					.stream()
					.pipeThrough(new DecompressionStream("gzip")),
			catch: streamFailure,
		});
		workspaceScript = yield* Stream.fromReadableStream({
			evaluate: () => readable,
			onError: streamFailure,
		}).pipe(Stream.decodeText(), Stream.mkString);
	}

	return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="text-scale" content="scale"><title>Dynamoi workspace</title><style>${WORKSPACE_STYLE}</style></head><body><main id="workspace"><header><h1>Dynamoi workspace</h1><p role="status" id="connection">Connecting to your host…</p></header><section id="content" aria-label="Artist workspace"></section><noscript>This workspace needs JavaScript. Use Dynamoi’s individual read tools to inspect your account.</noscript></main><script type="module">${workspaceScript.replaceAll("</script", "<\\/script")}</script></body></html>`;
});
export function registerWorkspaceResource(
	server: McpServer,
	uiDomain = "https://dynamoi.com",
): void {
	server.registerResource(
		"artist-workspace",
		WORKSPACE_RESOURCE_URI,
		{
			description: "Read-only artist, campaign and Smart Link workspace.",
			mimeType: "text/html;profile=mcp-app",
			title: "Dynamoi Artist Workspace",
		},
		(_uri, ctx) =>
			runMcpHostEffect(
				Effect.scoped(
					Effect.suspend(() =>
						ctx.mcpReq.signal.aborted ? Effect.interrupt : workspaceHtml(),
					),
				).pipe(
					Effect.mapError(
						(error) => new McpHostFailure({ cause: error.cause }),
					),
					Effect.map((html) => ({
						contents: [
							{
								_meta: {
									ui: {
										csp: {
											connectDomains: [],
											resourceDomains: [
												"https://streamit.fm",
												"https://media.streamit.fm",
												"https://media.dynamoi.com",
											],
										},
										domain: uiDomain,
										prefersBorder: true,
									},
								},
								mimeType: "text/html;profile=mcp-app",
								text: html,
								uri: WORKSPACE_RESOURCE_URI,
							},
						],
					})),
				),
				ctx.mcpReq.signal,
			),
	);
}
