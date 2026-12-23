// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import { WireUuid, formatWire } from "../wire-schema.js";
import * as Schema from "effect/Schema";

const PlaylistAnalyticsMcpInputSchema = strictStruct({
	artistId: formatWire(Schema.String, WireUuid),
});

export const PLAYLIST_ANALYTICS_CONTRACT = {
	capabilityId: "playlist_analytics",
	kind: "query",
	mcp: {
		definition: {
			description:
				"Check which tracked playlists added or dropped a song, when it appeared and how its position changed. Report playlist reach separately from actual listeners. The response includes freshness and snapshot dates with the playlist and movement rows. These observed placements are not attributed to a paid campaign.",
			destructiveHint: false,
			name: "dynamoi_get_playlist_analytics",
			openWorldHint: false,
			profiles: { directory: "advertised", full: "advertised" },
			readOnlyHint: true,
			schema: PlaylistAnalyticsMcpInputSchema,
			title: "Get Playlist Analytics",
		},
		directoryReason: "Read-only playlist analytics are directory-safe.",
		scopes: ["dynamoi:read"],
	},
	version: 1,
} as const;
