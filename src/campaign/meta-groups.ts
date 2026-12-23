// @generated from shared public contracts. Do not edit.
import { strictStruct, mutableArray } from "../wire-collections.js";
import {
	enumWire,
	WireUuid,
	defaultWire,
	extendWire,
	maxWire,
	minWire,
	strictWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import { WIRE_CATALOG_CURRENCIES } from "./list.js";
import { MetaAnalyticsDataSchema } from "./meta-analytics-wire.js";

/** @public Published by the standalone SDK. */
export const MetaCampaignGroupsRequestSchema = strictStruct({
	campaignGroups: maxWire(
		minWire(mutableArray(maxWire(minWire(mutableArray(WireUuid), 1), 20)), 1),
		10,
	),
	range: defaultWire(enumWire(["7d", "30d", "90d"]), "30d"),
});

/** @public Published npm API of `@dynamoi/mcp/campaign/meta-groups`; external consumers may import it. */
export const MetaCampaignGroupsInputSchema = strictWire(
	extendWire(MetaCampaignGroupsRequestSchema, { artistId: WireUuid }),
);

/** @public Published by the standalone SDK. */
export const MetaAnalyticsFreshnessSchema = Schema.Struct({
	_fetchedAtUTC: Schema.String,
	_nextRefreshAtUTC: Schema.String,
});

/** @public Published by the standalone SDK. */
export const MetaCampaignGroupSchema = Schema.Struct({
	campaignIds: mutableArray(Schema.String),
	data: MetaAnalyticsDataSchema,
	freshness: MetaAnalyticsFreshnessSchema,
});

/** @public Published by the standalone SDK. */
export const MetaCampaignGroupsResponseSchema = Schema.Struct({
	currency: Schema.Literal(WIRE_CATALOG_CURRENCIES[0]),
	start: Schema.String,
	end: Schema.String,
	groups: mutableArray(MetaCampaignGroupSchema),
});

export const META_CAMPAIGN_GROUPS_CONTRACT = {
	capabilityId: "meta_campaign_groups",
	kind: "query",
	version: 1,
	mcp: {
		definition: {
			name: "dynamoi_get_meta_campaign_groups",
			title: "Get Meta Campaign Groups",
			description:
				"Compare up to ten groups of campaigns belonging to one artist, with up to twenty campaign IDs per group, over 7, 30 or 90 days. Returns customer-visible Meta analytics and freshness in USD; unavailable counts remain null and distinct people are never summed across groups.",
			schema: MetaCampaignGroupsInputSchema,
			profiles: { full: "advertised", directory: "advertised" },
			readOnlyHint: true,
			destructiveHint: false,
			openWorldHint: false,
		},
		scopes: ["dynamoi:read"],
		directoryReason:
			"Bounded artist-authorized customer analytics from the existing grouped owner.",
	},
	mobile: { responseSchema: MetaCampaignGroupsResponseSchema },
} as const;
