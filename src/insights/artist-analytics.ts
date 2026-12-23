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
	'Check ad results and campaign spend across an artist’s campaigns. Use this for "how is my release doing?" and "are my ads working?" questions about an artist\'s Dynamoi campaigns. Use this when the user wants artist-level performance across all campaigns, including 30-day rollups or daily breakdowns. Pass granularity=DAILY when the user asks for a daily breakdown. Pass format=summary when the user wants a written rollup, a strongest-campaign verdict, or a direct answer you can relay immediately. If this tool already returned the requested strongest-campaign comparison, stop and answer instead of calling more analytics tools. For one campaign\'s metrics, use dynamoi_get_campaign with includeAnalytics=true.';

export const ARTIST_ANALYTICS_CONTRACT = {
	mcp: {
		descriptions: {
			full:
				artistAnalyticsDescription +
				" Full-profile responses also include smartLinks: artist-wide link totals, up to ten top links, source freshness and service-click evidence for the requested dates. Unique figures sum daily per-link users, not distinct people across the window. Missing or partial evidence is not zero.",
		},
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
			"Existing artist report; full-only Smart Link aggregation and directory exposure remain unchanged.",
	},
	mobile: { responseSchema: MobileSmartLinkAnalyticsSummaryResponseSchema },
} as const;
