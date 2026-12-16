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
	refineWire,
	strictWire,
	superRefineWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const MAX_SMART_LINK_ANALYTICS_RANGE_DAYS = 366;

export const MobileAnalyticsRangeSchema = enumWire(["7d", "30d", "90d"]);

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

export const MobileAnalyticsQuerySchema = Schema.Struct({
	range: defaultWire(nullableWire(MobileAnalyticsRangeSchema), "30d"),
});

export const MobileAnalyticsTrafficPointSchema = Schema.Struct({
	campaign: Schema.String,
	medium: Schema.String,
	musicServiceClicks: nullableWire(
		Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThanOrEqualTo(0)),
	),
	source: Schema.String,
	views: Schema.Finite.check(Schema.isInt()).check(
		Schema.isGreaterThanOrEqualTo(0),
	),
	attributionKey: optionalWire(Schema.String),
	attributionStatus: optionalWire(
		enumWire(["complete", "legacy", "ambiguous", "aggregate"]),
	),
	term: optionalWire(nullableWire(Schema.String)),
	content: optionalWire(nullableWire(Schema.String)),
	origin: optionalWire(nullableWire(Schema.String)),
});

const AnalyticsCountSchema = Schema.Finite.check(Schema.isInt()).check(
	Schema.isGreaterThanOrEqualTo(0),
);

export const MobileAudienceSaveFallbackSchema = Schema.Struct({
	records: AnalyticsCountSchema,
	identifiedUsers: AnalyticsCountSchema,
	unidentifiedRecords: AnalyticsCountSchema,
});

export const MobileAnalyticsTotalsSchema = Schema.Struct({
	musicServiceClicks: nullableWire(
		Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThanOrEqualTo(0)),
	),
	saveEvents: Schema.Finite.check(Schema.isInt()).check(
		Schema.isGreaterThanOrEqualTo(0),
	),
	saveRate: nullableWire(Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0))),
	serviceClickEvidence: MobileServiceClickEvidenceSchema,
	serviceClickRate: nullableWire(
		Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
	),
	views: Schema.Finite.check(Schema.isInt()).check(
		Schema.isGreaterThanOrEqualTo(0),
	),
	youtubeVideoPlays: Schema.Finite.check(Schema.isInt()).check(
		Schema.isGreaterThanOrEqualTo(0),
	),
	saveUsers: optionalWire(AnalyticsCountSchema),
	youtubeVideoPlayUsers: optionalWire(AnalyticsCountSchema),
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
	clicks: nullableWire(
		Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThanOrEqualTo(0)),
	),
	date: Schema.String,
	musicServiceClicks: nullableWire(
		Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThanOrEqualTo(0)),
	),
	saveEvents: Schema.Finite.check(Schema.isInt()).check(
		Schema.isGreaterThanOrEqualTo(0),
	),
	serviceClickEvidence: MobileServiceClickEvidenceSchema,
	views: Schema.Finite.check(Schema.isInt()).check(
		Schema.isGreaterThanOrEqualTo(0),
	),
	youtubeVideoPlays: Schema.Finite.check(Schema.isInt()).check(
		Schema.isGreaterThanOrEqualTo(0),
	),
	saveUsers: optionalWire(AnalyticsCountSchema),
	youtubeVideoPlayUsers: optionalWire(AnalyticsCountSchema),
	audienceSaveFallback: optionalWire(MobileAudienceSaveFallbackSchema),
});

export const MobileAnalyticsServicePointSchema = Schema.Struct({
	clicks: nullableWire(
		Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThanOrEqualTo(0)),
	),
	service: MobileAnalyticsServiceKeySchema,
});

export const MobileAnalyticsCountryPointSchema = Schema.Struct({
	clicks: nullableWire(
		Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThanOrEqualTo(0)),
	),
	countryCode: lengthWire(Schema.String, 2),
	views: Schema.Finite.check(Schema.isInt()).check(
		Schema.isGreaterThanOrEqualTo(0),
	),
});

export const MobileAnalyticsBreakdownCoverageSchema = Schema.Struct({
	basis: Schema.Literal("recorded_user_contributions"),
	serviceUsersMayOverlap: Schema.Boolean,
	countryUsersMayOverlap: Schema.Boolean,
	trafficUsersMayOverlap: Schema.Boolean,
	trafficScope: Schema.Literal("user_tagged"),
	omittedServiceClickUserContributions: nullableWire(AnalyticsCountSchema),
	omittedCountryViewUserContributions: AnalyticsCountSchema,
	omittedCountryClickUserContributions: nullableWire(AnalyticsCountSchema),
	omittedTrafficViewUserContributions: AnalyticsCountSchema,
	omittedTrafficClickUserContributions: nullableWire(AnalyticsCountSchema),
});

const IsoDateSchema = Schema.String.check(
	Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/, {
		toJsonSchema: () => ({ pattern: /^\d{4}-\d{2}-\d{2}$/.source }),
	}),
);

function isValidCalendarDate(value: string): boolean {
	const date = new Date(`${value}T00:00:00.000Z`);
	return (
		Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
	);
}

export const IsoCalendarDateSchema = refineWire(
	IsoDateSchema,
	isValidCalendarDate,
	{
		message: "must be a valid calendar date",
	},
);

export const DateRangeSchema = superRefineWire(
	strictWire(
		Schema.Struct({
			end: IsoDateSchema,
			start: IsoDateSchema,
		}),
	),
	(data, ctx) => {
		if (!isValidCalendarDate(data.start)) {
			ctx.addIssue({
				code: "custom",
				message: "start must be a valid calendar date",
				path: ["start"],
			});
		}
		if (!isValidCalendarDate(data.end)) {
			ctx.addIssue({
				code: "custom",
				message: "end must be a valid calendar date",
				path: ["end"],
			});
		}
		if (
			isValidCalendarDate(data.start) &&
			isValidCalendarDate(data.end) &&
			data.start > data.end
		) {
			ctx.addIssue({
				code: "custom",
				message: "start must be on or before end",
				path: ["start"],
			});
		}
	},
);

export const SmartLinkAnalyticsDateRangeSchema = superRefineWire(
	DateRangeSchema,
	(range, ctx) => {
		const days =
			(Date.parse(range.end) - Date.parse(range.start)) / 86400000 + 1;
		if (days > MAX_SMART_LINK_ANALYTICS_RANGE_DAYS) {
			ctx.addIssue({
				code: "custom",
				message: `Smart-link analytics date windows cover at most ${MAX_SMART_LINK_ANALYTICS_RANGE_DAYS} days`,
				path: ["end"],
			});
		}
	},
);

const ToolFormatSchema = enumWire(["json", "summary"]);

const DynamoiGetSmartLinkInputShape = {
	artistId: optionalWire(formatWire(Schema.String, WireUuid)),
	dateRange: optionalWire(SmartLinkAnalyticsDateRangeSchema),
	format: optionalWire(ToolFormatSchema),
	granularity: optionalWire(enumWire(["TOTAL", "DAILY"])),
	includeAnalytics: optionalWire(Schema.Boolean),
	includeArtistSettings: optionalWire(Schema.Boolean),
	includeBreakdowns: optionalWire(Schema.Boolean),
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
		ctx.addIssue({
			code: "custom",
			message:
				"Provide playLinkId, artistId with spotifyUrl, or artistId with includeArtistSettings=true",
			path: ["playLinkId"],
		});
	}
	if (
		(data.dateRange || data.granularity || data.includeBreakdowns) &&
		data.includeAnalytics !== true
	) {
		ctx.addIssue({
			code: "custom",
			message:
				"dateRange, granularity, and includeBreakdowns require includeAnalytics=true",
			path: ["includeAnalytics"],
		});
	}
}

const StrictDynamoiGetSmartLinkInputSchema = superRefineWire(
	strictWire(Schema.Struct(DynamoiGetSmartLinkInputShape)),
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
				"Use this when the user wants full details for one free Smart Link, including release, Spotify URL, public streamit.fm URL, current status, theme source, and next actions. Set includeAnalytics=true for visit/click analytics and includeArtistSettings=true for artist-level theme/pixel settings. In the final answer, lead with the public URL and do not expose internal IDs unless asked.",
			destructiveHint: false,
			name: "dynamoi_get_smart_link",
			openWorldHint: true,
			readOnlyHint: true,
			schema: DynamoiGetSmartLinkInputSchema,
			profiles: { directory: "advertised", full: "advertised" },
			title: "Get Smart Link",
		},
		scopes: ["dynamoi:read"],
		directoryReason: "Read-only per-link analytics are directory-safe.",
	},
} as const;
