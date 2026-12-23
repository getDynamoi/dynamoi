// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import { enumWire, WireUuid, defaultWire, formatWire } from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const AUDIENCE_ANALYTICS_CONTRACT = {
	capabilityId: "ios_audience_analytics",
	kind: "query",
	mcp: {
		definition: {
			description:
				"Use this when the user asks about an artist's streaming audience by country, service, paid/free tier, or daily trend. Choose range=7d, 30d, or 90d; it defaults to 30d. The response comes from audience analytics and preserves the requested date range. If the source is temporarily unavailable, report that instead of treating it as zero audience.",
			destructiveHint: false,
			name: "dynamoi_get_audience_analytics",
			openWorldHint: false,
			profiles: { directory: "advertised", full: "advertised" },
			readOnlyHint: true,
			schema: strictStruct({
				artistId: formatWire(Schema.String, WireUuid),
				range: defaultWire(enumWire(["7d", "30d", "90d"]), "30d"),
			}),
			title: "Get Audience Analytics",
		},
		directoryReason:
			"Read-only streaming audience analytics are directory-safe.",
		scopes: ["dynamoi:read"],
	},
	version: 1,
} as const;
