// @generated from shared public contracts. Do not edit.
import { addWireIssue } from "../shared-schemas.js";
import {
	MobileAnalyticsRangeSchema,
	shortAnalyticsPeriods,
	extendedAnalyticsPeriods,
} from "../insights/smart-link-analytics.js";
import { strictStruct, mutableArray } from "../wire-collections.js";
import {
	WireUuid,
	defaultWire,
	enumWire,
	optionalWire,
	maxWire,
	minWire,
	strictWire,
	superRefineWire,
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
	range: defaultWire(MobileAnalyticsRangeSchema, "30d"),
});

/** @public Published npm API of `@dynamoi/mcp/campaign/meta-groups`; external consumers may import it. */
export const MetaCampaignGroupsInputSchema = superRefineWire(
	strictWire(
		Schema.Struct({
			...MetaCampaignGroupsRequestSchema.fields,
			artistId: WireUuid,
			range: defaultWire(enumWire(shortAnalyticsPeriods), "30d"),
			history: optionalWire(enumWire(extendedAnalyticsPeriods)),
		}),
	),
	(value, ctx) => {
		if (value.history && value.range !== "30d")
			addWireIssue(ctx, "Omit range when using history.", "range");
	},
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
			title: "Compare groups of campaigns",
			description:
				"Compare specified groups of Spotify campaigns by spend, saves and follows per US dollar. For different start dates or artist-currency comparisons use dynamoi_get_artist_analytics. Calculate ratios only with complete data and positive spend. Supply up to ten groups for one artist, with up to twenty campaign IDs per group. Use range=7d, 30d or 90d. For longer reports, omit range and set history=180d or 365d. Returns customer-visible Meta analytics and freshness in USD; unavailable counts remain null and distinct people are never summed across groups.",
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
