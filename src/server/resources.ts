import { type McpServer, ResourceTemplate } from "@modelcontextprotocol/server";
import type { Phase3Adapter } from "./create-server";
import { registerDynamoiReferenceResources } from "./reference-resources";
import { safeParseWire, WireUuid } from "./wire-schema.generated";

export function registerDynamoiResources(
	server: McpServer,
	adapter: Phase3Adapter,
) {
	registerDynamoiReferenceResources(server);

	// Dynamic resources: lightweight equivalents to get_* tools
	server.registerResource(
		"artist-resource",
		new ResourceTemplate("dynamoi://artist/{artistId}", {
			list: () => ({ resources: [] }),
		}),
		{ mimeType: "application/json", title: "Artist" },
		async (uri, variables) => {
			const artistId = variables["artistId"];
			const parsed = safeParseWire(WireUuid, artistId);
			if (!parsed.success) {
				return {
					contents: [
						{
							mimeType: "application/json",
							text: JSON.stringify({
								message: "Invalid artistId",
								status: "error",
							}),
							uri: uri.href,
						},
					],
				};
			}
			const envelope = await adapter.getArtist({
				artistId: parsed.data,
			});
			return {
				contents: [
					{
						mimeType: "application/json",
						text: JSON.stringify(envelope),
						uri: uri.href,
					},
				],
			};
		},
	);

	server.registerResource(
		"campaign-resource",
		new ResourceTemplate("dynamoi://campaign/{campaignId}", {
			list: () => ({ resources: [] }),
		}),
		{ mimeType: "application/json", title: "Campaign" },
		async (uri, variables) => {
			const campaignId = variables["campaignId"];
			const parsed = safeParseWire(WireUuid, campaignId);
			if (!parsed.success) {
				return {
					contents: [
						{
							mimeType: "application/json",
							text: JSON.stringify({
								message: "Invalid campaignId",
								status: "error",
							}),
							uri: uri.href,
						},
					],
				};
			}
			const envelope = await adapter.getCampaign({
				campaignId: parsed.data,
			});
			return {
				contents: [
					{
						mimeType: "application/json",
						text: JSON.stringify(envelope),
						uri: uri.href,
					},
				],
			};
		},
	);

	server.registerResource(
		"smart-link-resource",
		new ResourceTemplate("dynamoi://smart-link/{playLinkId}", {
			list: () => ({ resources: [] }),
		}),
		{ mimeType: "application/json", title: "Smart Link" },
		async (uri, variables) => {
			const ownedSmartLinkId = variables["playLinkId"];
			const parsed = safeParseWire(WireUuid, ownedSmartLinkId);
			if (!parsed.success) {
				return {
					contents: [
						{
							mimeType: "application/json",
							text: JSON.stringify({
								message: "Invalid playLinkId",
								status: "error",
							}),
							uri: uri.href,
						},
					],
				};
			}
			const envelope = await adapter.getSmartLink({
				playLinkId: parsed.data,
			});
			return {
				contents: [
					{
						mimeType: "application/json",
						text: JSON.stringify(envelope),
						uri: uri.href,
					},
				],
			};
		},
	);

	server.registerResource(
		"smart-link-artist-settings-resource",
		new ResourceTemplate("dynamoi://artist/{artistId}/smart-link-settings", {
			list: () => ({ resources: [] }),
		}),
		{ mimeType: "application/json", title: "Smart Link Artist Settings" },
		async (uri, variables) => {
			const artistId = variables["artistId"];
			const parsed = safeParseWire(WireUuid, artistId);
			if (!parsed.success) {
				return {
					contents: [
						{
							mimeType: "application/json",
							text: JSON.stringify({
								message: "Invalid artistId",
								status: "error",
							}),
							uri: uri.href,
						},
					],
				};
			}
			const envelope = await adapter.getSmartLinkArtistSettings({
				artistId: parsed.data,
			});
			return {
				contents: [
					{
						mimeType: "application/json",
						text: JSON.stringify(envelope),
						uri: uri.href,
					},
				],
			};
		},
	);
}
