import type { McpServer } from "@modelcontextprotocol/server";
import { Schema } from "effect";
import {
	ARTIST_WORKSPACE_CONTRACT,
	addRecoverySafetyIssues,
	enumWire,
	maxWire,
	minWire,
	optionalWire,
	ResultErrorRecoverySchema,
	strictWire,
	superRefineWire,
	WireUuid,
} from "../../schemas";
import type { ResultEnvelope } from "../../types";
import { artists, cursor, object, type WorkspaceData } from "./data";
import { WORKSPACE_STYLE } from "./style";
import { WORKSPACE_SCRIPT_GZIP } from "./workspace-script.generated";
const WORKSPACE_RESOURCE_URI = "ui://dynamoi/artist-workspace-v1.html";
export const WORKSPACE_METADATA = {
	"openai/ui": { entrypoints: [{ type: "global" }, { type: "thread" }] },
	ui: { resourceUri: WORKSPACE_RESOURCE_URI },
} as const;
const WorkspaceOutputSchema = superRefineWire(
	strictWire(
		Schema.Struct({
			data: optionalWire(
				strictWire(
					Schema.Struct({
						artistCount: Schema.Finite.check(Schema.isInt()).check(
							Schema.isGreaterThanOrEqualTo(0),
						),
						artists: maxWire(
							Schema.mutable(
								Schema.Array(
									strictWire(
										Schema.Struct({
											id: WireUuid,
											name: maxWire(minWire(Schema.String, 1), 160),
											organizationName: optionalWire(
												maxWire(minWire(Schema.String, 1), 160),
											),
										}),
									),
								),
							),
							50,
						),
						nextCursor: optionalWire(maxWire(minWire(Schema.String, 1), 2048)),
					}),
				),
			),
			kind: optionalWire(
				enumWire(["validation", "business", "platform", "unknown"]),
			),
			message: optionalWire(maxWire(Schema.String, 200)),
			...ResultErrorRecoverySchema.fields,
			status: enumWire(["success", "error"]),
		}),
	),
	(result, ctx) => {
		if (result.status === "error") {
			addRecoverySafetyIssues(result, ctx);
		} else {
			for (const field of Object.keys(ResultErrorRecoverySchema.fields)) {
				if ((result as Record<string, unknown>)[field] !== undefined) {
					ctx.addIssue({
						code: "custom",
						message: "Recovery metadata is only valid on error results.",
						path: [field],
					});
				}
			}
		}
		if (result.status === "success" && !result.data) {
			ctx.addIssue({
				code: "custom",
				message: "Success requires workspace data",
				path: ["data"],
			});
		}
		if (result.status === "error" && (!result.message || result.data)) {
			ctx.addIssue({
				code: "custom",
				message: "Error requires a message and no account data",
			});
		}
	},
);
export const WORKSPACE_TOOL_DEFINITION = {
	...ARTIST_WORKSPACE_CONTRACT.mcp.definition,
	outputSchema: WorkspaceOutputSchema,
} as const;
export type WorkspaceReaders = {
	getCurrentUser(input: unknown): Promise<ResultEnvelope<object>>;
	listArtists(input: unknown): Promise<ResultEnvelope<object>>;
};
export async function openWorkspace(
	adapter: WorkspaceReaders,
): Promise<ResultEnvelope<WorkspaceData>> {
	const overview = await adapter.getCurrentUser({ format: "json" });
	if (overview.status === "error") {
		return overview;
	}
	if (overview.status !== "success") {
		return {
			message:
				"Your workspace overview returned incomplete data. Retry this read.",
			status: "error",
		};
	}
	const artistCount = object(overview.data)["artistCount"];
	if (
		typeof artistCount !== "number" ||
		!Number.isFinite(artistCount) ||
		!Number.isInteger(artistCount) ||
		artistCount < 0
	) {
		return {
			message:
				"Your workspace overview returned incomplete data. Retry this read.",
			status: "error",
		};
	}
	const roster = await adapter.listArtists({ format: "json", limit: 50 });
	if (roster.status === "error") {
		return roster;
	}
	if (roster.status !== "success") {
		return {
			message: "Your artist roster returned incomplete data. Retry this read.",
			status: "error",
		};
	}
	const raw = object(roster.data);
	if (
		!Array.isArray(raw["artists"]) ||
		raw["artists"].length > 50 ||
		artists(raw["artists"]).length !== raw["artists"].length
	) {
		return {
			message:
				"Your artist roster returned incomplete data. Retry before treating this account as empty.",
			status: "error",
		};
	}
	const nextCursor = cursor(raw["nextCursor"]);
	const data: WorkspaceData = {
		artistCount,
		artists: artists(raw["artists"]),
		...(nextCursor ? { nextCursor } : {}),
	};
	return { data, status: "success" };
}
// Cache only the resolved immutable asset, never a request-bound stream or Promise.
let workspaceScript: string | undefined;
async function workspaceHtml(): Promise<string> {
	if (workspaceScript === undefined) {
		const bytes = Uint8Array.from(atob(WORKSPACE_SCRIPT_GZIP), (value) =>
			value.charCodeAt(0),
		);
		workspaceScript = await new Response(
			new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")),
		).text();
	}

	return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="text-scale" content="scale"><title>Dynamoi workspace</title><style>${WORKSPACE_STYLE}</style></head><body><main id="workspace"><header><h1>Dynamoi workspace</h1><p>Artists, campaigns and Smart Links</p></header><p role="status" id="connection">Connecting to your host…</p><section id="content" aria-label="Artist workspace"></section><noscript>This workspace needs JavaScript. Use Dynamoi’s individual read tools to inspect your account.</noscript></main><script>${workspaceScript.replaceAll("</script", "<\\/script")}</script></body></html>`;
}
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
		async () => ({
			contents: [
				{
					_meta: {
						ui: {
							csp: { connectDomains: [], resourceDomains: [] },
							domain: uiDomain,
							prefersBorder: true,
						},
					},
					mimeType: "text/html;profile=mcp-app",
					text: await workspaceHtml(),
					uri: WORKSPACE_RESOURCE_URI,
				},
			],
		}),
	);
}
