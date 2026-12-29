import { strictStruct } from "../wire-collections.js";
import { WireUuid, formatWire } from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const GROWTH_AUDIT_CONTRACT = {
	capabilityId: "growth_audit",
	kind: "query",
	mcp: {
		definition: {
			description:
				"Use this to see how Spotify monthly listeners changed. Includes the Dynamoi Score when enough listener history exists. For the full point breakdown use dynamoi_get_artist_analytics with scoreAsOf. Check playlist reach, Spotify growth indicators and recommendations. The response carries its status, coverage dates, and limitations; preserve unavailable or stale status and do not treat a missing metric as zero. This is Spotify and market insight data, not paid campaign performance.",
			destructiveHint: false,
			name: "dynamoi_get_growth_audit",
			openWorldHint: false,
			profiles: { directory: "advertised", full: "advertised" },
			readOnlyHint: true,
			schema: strictStruct({ artistId: formatWire(Schema.String, WireUuid) }),
			title: "Check Spotify listener growth",
		},
		directoryReason: "Read-only growth audit insights are directory-safe.",
		scopes: ["dynamoi:read"],
	},
	version: 1,
} as const;
