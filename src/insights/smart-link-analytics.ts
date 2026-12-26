// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import {
	addWireIssue,
	IsoCalendarDateSchema as CalendarDate,
	IsoDateSchema,
	isValidCalendarDate,
} from "../shared-schemas.js";
import { NonNegativeInteger } from "../integer-wire.js";
import {
	enumWire,
	nullableWire,
	type WireRefinementContext,
	WireUuid,
	defaultWire,
	lengthWire,
	maxWire,
	minWire,
	optionalWire,
	superRefineWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

/** @public Published by the standalone SDK. */
export const MAX_SMART_LINK_ANALYTICS_RANGE_DAYS = 366;

export const shortAnalyticsPeriods = ["7d", "30d", "90d"] as const;
export const extendedAnalyticsPeriods = ["180d", "365d"] as const;
/** @public Supported preset windows for standalone SDK clients. */
export const analyticsPresets = [
	...shortAnalyticsPeriods,
	...extendedAnalyticsPeriods,
] as const;
export const MobileAnalyticsRangeSchema = enumWire(analyticsPresets);

/** @public Published npm API of `@dynamoi/mcp/insights/smart-link-analytics`; external consumers may import it. */
export const MobileAnalyticsServiceKeySchema = enumWire([
	"spotify",
	"apple_music",
	"youtube",
	"tidal",
	"deezer",
	"amazon_music",
	"soundcloud",
	"pandora",
]);

export const MobileServiceClickEvidenceSchema = enumWire([
	"available",
	"partial",
	"unavailable",
]);

/** @public Published by the standalone SDK. */
export const MobileAnalyticsQuerySchema = Schema.Struct({
	range: defaultWire(nullableWire(MobileAnalyticsRangeSchema), "30d"),
});

export const MobileAnalyticsTrafficPointSchema = Schema.Struct({
	campaign: Schema.String,
	medium: Schema.String,
	musicServiceClicks: nullableWire(NonNegativeInteger),
	source: Schema.String,
	views: NonNegativeInteger,
	attributionKey: optionalWire(Schema.String),
	attributionStatus: optionalWire(
		enumWire(["complete", "legacy", "ambiguous", "aggregate"]),
	),
	term: optionalWire(nullableWire(Schema.String)),
	content: optionalWire(nullableWire(Schema.String)),
	origin: optionalWire(nullableWire(Schema.String)),
});

export const MobileAudienceSaveFallbackSchema = Schema.Struct({
	records: NonNegativeInteger,
	identifiedUsers: NonNegativeInteger,
	unidentifiedRecords: NonNegativeInteger,
});

// The installed views/clicks/saveEvents slots count daily users. Keep their values stable.
export const mobileEventCounts = {
	pageViews: optionalWire(NonNegativeInteger),
	serviceClickEvents: optionalWire(nullableWire(NonNegativeInteger)),
	saveFollowEvents: optionalWire(NonNegativeInteger),
};

export const MobileAnalyticsTotalsSchema = Schema.Struct({
	...mobileEventCounts,
	periodComplete: optionalWire(Schema.Boolean),
	musicServiceClicks: nullableWire(NonNegativeInteger),
	saveEvents: NonNegativeInteger,
	saveRate: nullableWire(Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0))),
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
	saveRateExceedsOne: optionalWire(nullableWire(Schema.Boolean)),
	saveRateUnavailableReason: optionalWire(
		nullableWire(
			enumWire(["zero_denominator", "unidentified_audience_records"]),
		),
	),
});

export const MobileAnalyticsDailyPointSchema = Schema.Struct({
	...mobileEventCounts,
	clicks: nullableWire(NonNegativeInteger),
	date: Schema.String,
	musicServiceClicks: nullableWire(NonNegativeInteger),
	saveEvents: NonNegativeInteger,
	serviceClickEvidence: MobileServiceClickEvidenceSchema,
	views: NonNegativeInteger,
	youtubeVideoPlays: NonNegativeInteger,
	saveUsers: optionalWire(NonNegativeInteger),
	youtubeVideoPlayUsers: optionalWire(NonNegativeInteger),
	audienceSaveFallback: optionalWire(MobileAudienceSaveFallbackSchema),
});

export const MobileAnalyticsServicePointSchema = Schema.Struct({
	clicks: nullableWire(NonNegativeInteger),
	service: MobileAnalyticsServiceKeySchema,
});

export const MobileAnalyticsCountryPointSchema = Schema.Struct({
	pageViews: mobileEventCounts.pageViews,
	serviceClickEvents: mobileEventCounts.serviceClickEvents,
	clicks: nullableWire(NonNegativeInteger),
	countryCode: lengthWire(Schema.String, 2),
	views: NonNegativeInteger,
});

export const MobileAnalyticsBreakdownCoverageSchema = Schema.Struct({
	basis: Schema.Literal("recorded_user_contributions"),
	serviceUsersMayOverlap: Schema.Boolean,
	countryUsersMayOverlap: Schema.Boolean,
	trafficUsersMayOverlap: Schema.Boolean,
	trafficScope: Schema.Literal("user_tagged"),
	omittedServiceClickUserContributions: nullableWire(NonNegativeInteger),
	omittedCountryViewUserContributions: NonNegativeInteger,
	omittedCountryClickUserContributions: nullableWire(NonNegativeInteger),
	omittedTrafficViewUserContributions: NonNegativeInteger,
	omittedTrafficClickUserContributions: nullableWire(NonNegativeInteger),
});

/** @public Published by the standalone SDK. */
export const IsoCalendarDateSchema = CalendarDate;

export const DateRangeSchema = superRefineWire(
	strictStruct({
		end: IsoDateSchema,
		start: IsoDateSchema,
	}),
	(data, ctx) => {
		const validStart = isValidCalendarDate(data.start);
		if (!validStart) {
			addWireIssue(ctx, "start must be a valid calendar date", "start");
		}
		const validEnd = isValidCalendarDate(data.end);
		if (!validEnd) {
			addWireIssue(ctx, "end must be a valid calendar date", "end");
		}
		if (validStart && validEnd && data.start > data.end) {
			addWireIssue(ctx, "start must be on or before end", "start");
		}
	},
);

/** @public Published by the standalone SDK. */
export const SmartLinkAnalyticsDateRangeSchema = superRefineWire(
	DateRangeSchema,
	(range, ctx) => {
		const days =
			(Date.parse(range.end) - Date.parse(range.start)) / 86400000 + 1;
		if (days > MAX_SMART_LINK_ANALYTICS_RANGE_DAYS) {
			addWireIssue(
				ctx,
				`Smart-link analytics date windows cover at most ${MAX_SMART_LINK_ANALYTICS_RANGE_DAYS} days`,
				"end",
			);
		}
	},
);

const ToolFormatSchema = enumWire(["json", "summary"]);

const DynamoiGetSmartLinkInputShape = {
	artistId: optionalWire(formatWire(Schema.String, WireUuid)),
	dateRange: optionalWire(SmartLinkAnalyticsDateRangeSchema),
	format: optionalWire(ToolFormatSchema),
	granularity: optionalWire(enumWire(["TOTAL", "DAILY"])),
	includeAnalytics: optionalWire(Schema.Boolean).annotate({
		description:
			"Request visits and streaming service clicks for this page. Clicks cannot confirm streams.",
	}),
	includeArtistSettings: optionalWire(Schema.Boolean).annotate({
		description:
			"Read current artist settings before proposing a change to the hub.",
	}),
	includeBreakdowns: optionalWire(Schema.Boolean).annotate({
		description:
			"With includeAnalytics, request country and service details. Visitors may use several services.",
	}),
	playLinkId: optionalWire(formatWire(Schema.String, WireUuid)),
	spotifyUrl: optionalWire(maxWire(minWire(trimWire(Schema.String), 1), 500)),
} as const;

function validateDynamoiGetSmartLinkInput(
	data: Schema.Struct<typeof DynamoiGetSmartLinkInputShape>["Type"],
	ctx: WireRefinementContext,
) {
	const settingsOnly =
		data.includeArtistSettings === true &&
		!data.playLinkId &&
		!data.spotifyUrl &&
		Boolean(data.artistId);
	if (!(
		data.playLinkId ||
		(data.artistId && data.spotifyUrl) ||
		settingsOnly
	)) {
		addWireIssue(
			ctx,
			"Provide playLinkId, artistId with spotifyUrl, or artistId with includeArtistSettings=true",
			"playLinkId",
		);
	}
	if (
		(data.dateRange || data.granularity || data.includeBreakdowns) &&
		data.includeAnalytics !== true
	) {
		addWireIssue(
			ctx,
			"dateRange, granularity, and includeBreakdowns require includeAnalytics=true",
			"includeAnalytics",
		);
	}
}

const StrictDynamoiGetSmartLinkInputSchema = superRefineWire(
	strictStruct(DynamoiGetSmartLinkInputShape),
	validateDynamoiGetSmartLinkInput,
);

/** @public Published npm API of `@dynamoi/mcp/insights/smart-link-analytics`; external consumers may import it. */
export const DynamoiGetSmartLinkInputSchema =
	StrictDynamoiGetSmartLinkInputSchema;

export const SMART_LINK_ANALYTICS_CONTRACT = {
	dateRangeSchema: DateRangeSchema,
	isoCalendarDateSchema: IsoCalendarDateSchema,
	analyticsDateRangeSchema: SmartLinkAnalyticsDateRangeSchema,
	mcp: {
		definition: {
			description:
				"Find one release page or check where fans clicked. For visits and service clicks by country, set includeAnalytics=true and includeBreakdowns=true. A click cannot confirm a stream. Missing clicks are unknown. For one free Smart Link, get the release, Spotify URL, public streamit.fm URL, status, theme source and next actions. Set includeArtistSettings=true for artist-level theme/pixel settings. In the final answer, lead with the public URL and do not expose internal IDs unless asked.",
			destructiveHint: false,
			name: "dynamoi_get_smart_link",
			openWorldHint: true,
			readOnlyHint: true,
			schema: DynamoiGetSmartLinkInputSchema,
			profiles: { directory: "advertised", full: "advertised" },
			title: "Check one Smart Link",
		},
		scopes: ["dynamoi:read"],
		directoryReason: "Read-only per-link analytics are directory-safe.",
	},
} as const;
