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
	mobileEventCounts,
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
	).annotate({
		description:
			"Request a Score alone for today or a UTC date. Historical values use retained observations and today’s formula.",
	}),
	compareScoreTo: optionalWire(IsoCalendarDateSchema).annotate({
		description:
			"Earlier UTC date to compare with scoreAsOf. Check whether either reading was reconstructed.",
	}),
	breakdown: optionalWire(
		enumWire([
			"campaigns",
			"countries",
			"creatives",
			"placements",
			"demographics",
		]),
	).annotate({
		description:
			"Compare Smart Campaigns by campaign, ad creative, country, placement or demographic group. Use JSON totals and a date range of up to 366 days.",
	}),
	campaignId: optionalWire(formatWire(Schema.String, WireUuid)).annotate({
		description:
			"Limit a breakdown to one verified campaign belonging to this artist.",
	}),
	includeArchived: optionalWire(Schema.Boolean).annotate({
		description: "Include archived campaigns in this breakdown when requested.",
	}),
	offset: optionalWire(NonNegativeInteger).annotate({
		description:
			"Continue a breakdown using its nextOffset with the same filters before ranking results.",
	}),
	dateRange: optionalWire(DateRangeSchema).annotate({
		description:
			"Inclusive start and end for ad results or Smart Link traffic. Omit for a Score.",
	}),
	format: optionalWire(ToolFormatSchema).annotate({
		description: "Use JSON for calculations and summary for a written rollup.",
	}),
	granularity: optionalWire(enumWire(["TOTAL", "DAILY"])).annotate({
		description: "Use DAILY for trends over time and TOTAL for a breakdown.",
	}),
});

/** @public Published by the standalone SDK. */
export const MobileSmartLinkAnalyticsSummaryResponseSchema = Schema.Struct({
	byCountry: mutableArray(MobileAnalyticsCountryPointSchema),
	byService: mutableArray(MobileAnalyticsServicePointSchema),
	serviceActivity: optionalWire(
		mutableArray(
			Schema.Struct({
				service: Schema.String,
				clicks: NonNegativeInteger,
				clickers: NonNegativeInteger,
				label: optionalWire(Schema.String),
			}),
		),
	),
	daily: mutableArray(MobileAnalyticsDailyPointSchema),
	dataThroughDate: nullableWire(Schema.String),
	lastUpdatedAtIso: nullableWire(WireIsoDateTime()),
	range: MobileAnalyticsRangeSchema,
	serviceClickDataFromDate: nullableWire(Schema.String),
	serviceClickDataThroughDate: nullableWire(Schema.String),
	serviceClickEvidence: MobileServiceClickEvidenceSchema,
	topLinks: mutableArray(
		Schema.Struct({
			...mobileEventCounts,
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
	"Use this to compare ad results by campaign, country or creative, check Smart Link traffic or explain a change in Dynamoi Score. For a score-only report with stage and contributing levers, set scoreAsOf to today or YYYY-MM-DD (UTC), optionally compareScoreTo an earlier date. Historical scores use retained readings and today’s formula. For artist ad and link totals, use an inclusive dateRange. Use granularity=DAILY for trends or format=summary for a rollup. Link uniques sum daily per-link users. For ad comparisons request breakdown instead (JSON totals, up to 366 days). Choose campaigns, countries, creatives, placements or demographics for linked Meta Smart Campaigns. Set includeArchived=true to include archived campaigns in the breakdown. Optional campaignId scopes that breakdown to one Dynamoi campaign. Follow nextOffset with offset before ranking comparable campaigns by a stated metric. Missing or partial data is not zero. For a single campaign across channels use dynamoi_get_campaign with includeAnalytics=true.";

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
			title: "Check artist results or Dynamoi Score",
			profiles: { full: "advertised", directory: "advertised" },
		},
		scopes: ["dynamoi:read"],
		directoryReason:
			"Authorized artist reports include aggregate link and campaign performance.",
	},
	mobile: { responseSchema: MobileSmartLinkAnalyticsSummaryResponseSchema },
} as const;
