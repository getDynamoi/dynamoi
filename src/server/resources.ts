import { type McpServer, ResourceTemplate } from "@modelcontextprotocol/server";
import * as Effect from "effect/Effect";
import type { ResultEnvelope } from "../types";
import type { NativePhase3Adapter, Phase3Adapter } from "./create-server";
import type { McpHostRunner } from "./effect-boundary.entrypoint";
import { invokeMcpAdapter } from "./sdk.adapter.js";
import { registerDynamoiReferenceResources } from "./reference-resources";
import { safeParseWire, WireUuid } from "../wire-schema";

export function registerDynamoiResources(
	server: McpServer,
	adapter: Phase3Adapter | NativePhase3Adapter,
	run: McpHostRunner,
) {
	registerDynamoiReferenceResources(server);

	const register = (
		name: string,
		template: string,
		title: string,
		field: string,
		read: (
			id: string,
		) =>
			| Promise<ResultEnvelope<unknown>>
			| Effect.Effect<ResultEnvelope<unknown>, Error>,
	) => {
		const readResource = Effect.fn("Mcp.readResource")(function* (
			uri: URL,
			value: string | string[] | undefined,
		) {
			const parsed = safeParseWire(WireUuid, value);
			const envelope = parsed.success
				? yield* invokeMcpAdapter(() => read(parsed.data))
				: { message: `Invalid ${field}`, status: "error" };
			return {
				contents: [
					{
						mimeType: "application/json",
						text: JSON.stringify(envelope),
						uri: uri.href,
					},
				],
			};
		});
		server.registerResource(
			name,
			new ResourceTemplate(template, { list: () => ({ resources: [] }) }),
			{ mimeType: "application/json", title },
			(uri, variables, ctx) =>
				run(readResource(uri, variables[field]), ctx.mcpReq.signal),
		);
	};

	register(
		"artist-resource",
		"dynamoi://artist/{artistId}",
		"Artist",
		"artistId",
		(artistId) => adapter.getArtist({ artistId }),
	);
	register(
		"campaign-resource",
		"dynamoi://campaign/{campaignId}",
		"Campaign",
		"campaignId",
		(campaignId) => adapter.getCampaign({ campaignId }),
	);
	register(
		"smart-link-resource",
		"dynamoi://smart-link/{playLinkId}",
		"Smart Link",
		"playLinkId",
		(playLinkId) => adapter.getSmartLink({ playLinkId }),
	);
	register(
		"smart-link-artist-settings-resource",
		"dynamoi://artist/{artistId}/smart-link-settings",
		"Smart Link Artist Settings",
		"artistId",
		(artistId) => adapter.getSmartLinkArtistSettings({ artistId }),
	);
}
