// @generated from shared public contracts. Do not edit.
import { strictStruct, mutableArray } from "../wire-collections.js";
import { NonNegativeInteger } from "../integer-wire.js";
import {
	enumWire,
	nullableWire,
	WireIsoDateTime,
	WireUrl,
	WireUuid,
	maxWire,
	optionalWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import {
	DateRangeSchema,
	IsoCalendarDateSchema,
	MobileAnalyticsBreakdownCoverageSchema,
	MobileAudienceSaveFallbackSchema,
	MobileAnalyticsCountryPointSchema,
	MobileAnalyticsServicePointSchema,
	MobileAnalyticsDailyPointSchema,
	MobileAnalyticsRangeSchema,
	MobileServiceClickEvidenceSchema,
	MobileAnalyticsTotalsSchema,
	MobileAnalyticsTrafficPointSchema,
} from "./smart-link-analytics.js";

const ToolFormatSchema = enumWire(["json", "summary"]);

const MobileAnalyticsReleaseTypeSchema = enumWire([
	"single",
	"album",
	"ep",
	"compilation",
	"unknown",
]);

/** @public Published by the standalone SDK. */
export const DynamoiGetArtistAnalyticsInputSchema = strictStruct({
	artistId: formatWire(Schema.String, WireUuid),
	scoreAsOf: optionalWire(
		Schema.Union([Schema.Literal("today"), IsoCalendarDateSchema]),
	),
	compareScoreTo: optionalWire(IsoCalendarDateSchema),
	breakdown: optionalWire(
		enumWire([
			"campaigns",
			"countries",
			"creatives",
			"placements",
			"demographics",
		]),
	),
	campaignId: optionalWire(formatWire(Schema.String, WireUuid)),
	includeArchived: optionalWire(Schema.Boolean),
	offset: optionalWire(NonNegativeInteger),
	dateRange: optionalWire(DateRangeSchema),
	format: optionalWire(ToolFormatSchema),
	granularity: optionalWire(enumWire(["TOTAL", "DAILY"])),
});

/** @public Published by the standalone SDK. */
export const MobileSmartLinkAnalyticsSummaryResponseSchema = Schema.Struct({
	byCountry: mutableArray(MobileAnalyticsCountryPointSchema),
	byService: mutableArray(MobileAnalyticsServicePointSchema),
	daily: mutableArray(MobileAnalyticsDailyPointSchema),
	dataThroughDate: nullableWire(Schema.String),
	lastUpdatedAtIso: nullableWire(WireIsoDateTime()),
	range: MobileAnalyticsRangeSchema,
	serviceClickDataFromDate: nullableWire(Schema.String),
	serviceClickDataThroughDate: nullableWire(Schema.String),
	serviceClickEvidence: MobileServiceClickEvidenceSchema,
	topLinks: mutableArray(
		Schema.Struct({
			coverImageUrl: nullableWire(WireUrl),
			musicServiceClicks: nullableWire(NonNegativeInteger),
			playLinkId: Schema.String,
			releaseName: Schema.String,
			releaseSlug: Schema.String,
			releaseType: MobileAnalyticsReleaseTypeSchema,
			saveEvents: NonNegativeInteger,
			serviceClickEvidence: MobileServiceClickEvidenceSchema,
			serviceClickRate: nullableWire(
				Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
			),
			views: NonNegativeInteger,
			youtubeVideoPlays: NonNegativeInteger,
			saveUsers: optionalWire(NonNegativeInteger),
			youtubeVideoPlayUsers: optionalWire(NonNegativeInteger),
			audienceSaveFallback: optionalWire(MobileAudienceSaveFallbackSchema),
			serviceClickRateExceedsOne: optionalWire(nullableWire(Schema.Boolean)),
		}),
	),
	totals: MobileAnalyticsTotalsSchema,
	trafficSources: optionalWire(
		maxWire(mutableArray(MobileAnalyticsTrafficPointSchema), 10),
	),
	dateRange: optionalWire(
		Schema.Struct({ start: Schema.String, end: Schema.String }),
	),
	includesCurrentUtcDay: optionalWire(Schema.Boolean),
	uniqueMetricAggregation: optionalWire(
		Schema.Literal("sum_daily_per_link_uniques"),
	),
	rateBasis: optionalWire(Schema.Literal("independent_daily_user_counts")),
	breakdownCoverage: optionalWire(MobileAnalyticsBreakdownCoverageSchema),
});

const artistAnalyticsDescription =
	"Read the Dynamoi Score, ad results or Smart Link traffic. For a score-only report with stage and contributing levers, set scoreAsOf to today or YYYY-MM-DD (UTC), optionally compareScoreTo an earlier date. Historical scores use retained readings and today’s formula. For artist ad and link totals, use an inclusive dateRange. Use granularity=DAILY for trends or format=summary for a rollup. Link uniques sum daily per-link users. For ad comparisons request breakdown instead (JSON totals, up to 366 days). Choose campaigns, countries, creatives, placements or demographics for linked Meta Smart Campaigns. Set includeArchived=true to include archived campaigns in the breakdown. Optional campaignId scopes that breakdown to one Dynamoi campaign. Follow nextOffset with offset before ranking comparable campaigns by a stated metric. Missing or partial data is not zero. For a single campaign across channels use dynamoi_get_campaign with includeAnalytics=true.";

export const ARTIST_ANALYTICS_CONTRACT = {
	mcp: {
		descriptions: { full: artistAnalyticsDescription },
		definition: {
			description: artistAnalyticsDescription,
			destructiveHint: false,
			name: "dynamoi_get_artist_analytics",
			openWorldHint: false,
			readOnlyHint: true,
			schema: DynamoiGetArtistAnalyticsInputSchema,
			title: "Get Artist Analytics",
			profiles: { full: "advertised", directory: "advertised" },
		},
		scopes: ["dynamoi:read"],
		directoryReason:
			"Authorized artist reports include aggregate link and campaign performance.",
	},
	mobile: { responseSchema: MobileSmartLinkAnalyticsSummaryResponseSchema },
} as const;
