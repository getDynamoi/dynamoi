import { YouTubeStrategyKeySchema } from "./submission.js";
import {
	enumWire,
	nullableWire,
	WireIsoDate,
	WireIsoDateTime,
	WireUrl,
	WireUuid,
	lengthWire,
	minWire,
	optionalWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import {
	CampaignDailyMaximumStatusSchema,
	MobileCampaignBudgetPresentationSchema,
} from "./budget-presentation.js";
import {
	WireCatalogCurrencySchema as MobileCatalogCurrencySchema,
	CurrencyExponentSchema as MobileCurrencyExponentSchema,
	MinorAmountSchema as MobileMinorAmountSchema,
} from "./list.js";

const CHECKED_MODERATION_CATEGORIES = [
	"Illicit Drugs",
	"Sexual",
	"Violent",
	"Firearms & Weapons",
	"Profanity",
	"Death, Harm & Tragedy",
] as const;

// Only setup owns a named Swift enum. The native generator keys references by literal array identity.
export const YouTubeCampaignStrategySchema = enumWire([
	...YouTubeStrategyKeySchema.literals,
]);

export const MobileYouTubeCampaignAdCopyModeSchema = enumWire([
	"assisted",
	"preserve",
]);

export const MobileYouTubeCampaignBudgetTypeSchema = enumWire([
	"DAILY",
	"TOTAL",
]);

export const MobileYouTubeCampaignStepSchema = enumWire([
	"content",
	"location",
	"adCopy",
	"budget",
]);

const MobileYouTubeCampaignStrategyOptionSchema = Schema.Struct({
	fixedBudgetType: nullableWire(Schema.Literal("TOTAL")),
	isAvailable: Schema.Boolean,
	isRecommended: Schema.Boolean,
	key: YouTubeCampaignStrategySchema,
	requiresPlaylist: Schema.Boolean,
});

const MobileYouTubeCampaignBlockingPrereqSchema = enumWire([
	"artist_access",
	"billing",
	"billing_suspended",
	"prereqs_unavailable",
	"youtube_connection",
]);

const MobileYouTubeCampaignSetupPrereqSchema = enumWire([
	"artist_access",
	"billing",
	"billing_suspended",
	"prereqs_unavailable",
	"youtube_connection",
	"google_ads_permission",
]);

const MobileYouTubeCampaignChannelSchema = Schema.Struct({
	id: Schema.String,
	isMonetized: Schema.Boolean,
	subscribers: nullableWire(
		Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThanOrEqualTo(0)),
	),
	thumbnailUrl: nullableWire(WireUrl),
	title: Schema.String,
});

const MobileYouTubeCampaignPlaylistSchema = Schema.Struct({
	id: Schema.String,
	itemCount: nullableWire(
		Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThanOrEqualTo(0)),
	),
	thumbnailUrl: nullableWire(WireUrl),
	title: Schema.String,
});

const MobileYouTubeCampaignDraftSummarySchema = Schema.Struct({
	activeStep: nullableWire(MobileYouTubeCampaignStepSchema),
	adCopy: Schema.suspend(() =>
		nullableWire(MobileYouTubeCampaignAdCopyDraftSchema),
	),
	budget: Schema.suspend(() =>
		nullableWire(MobileYouTubeCampaignBudgetDraftSchema),
	),
	campaignId: WireUuid,
	completedSteps: Schema.mutable(Schema.Array(MobileYouTubeCampaignStepSchema)),
	content: Schema.suspend(() => MobileYouTubeCampaignContentDraftSchema),
	generationJobId: nullableWire(WireUuid),
	location: Schema.suspend(() =>
		nullableWire(MobileYouTubeCampaignLocationDraftSchema),
	),
	updatedAt: nullableWire(WireIsoDateTime()),
});

export const MobileYouTubeCampaignSetupResponseSchema = Schema.Struct({
	budgetPresentation: optionalWire(MobileCampaignBudgetPresentationSchema),
	artistId: Schema.String,
	artistName: Schema.String,
	availableCountries: Schema.mutable(
		Schema.Array(
			Schema.Struct({
				code: lengthWire(Schema.String, 2),
				name: minWire(Schema.String, 1),
			}),
		),
	),
	blockingPrereqs: Schema.mutable(
		Schema.Array(MobileYouTubeCampaignBlockingPrereqSchema),
	),
	budgetPolicy: Schema.Struct({
		currency: MobileCatalogCurrencySchema,
		currencyExponent: optionalWire(MobileCurrencyExponentSchema),
		maximumDailyBudgetCents: Schema.Finite.check(Schema.isInt()).check(
			Schema.isGreaterThanOrEqualTo(0),
		),
		maximumDailyBudgetMinor: optionalWire(MobileMinorAmountSchema),
		minimumCampaignDays: Schema.Finite.check(Schema.isInt()).check(
			Schema.isGreaterThan(0),
		),
		minimumDailyBudgetCents: Schema.Finite.check(Schema.isInt()).check(
			Schema.isGreaterThan(0),
		),
		minimumDailyBudgetMinor: optionalWire(MobileMinorAmountSchema),
		minimumEndDate: WireIsoDate,
		minimumTotalBudgetCents: Schema.Finite.check(Schema.isInt()).check(
			Schema.isGreaterThan(0),
		),
		minimumTotalBudgetMinor: optionalWire(MobileMinorAmountSchema),
		dailyMaximumStatus: optionalWire(CampaignDailyMaximumStatusSchema),
	}),
	channel: nullableWire(MobileYouTubeCampaignChannelSchema),
	draft: nullableWire(MobileYouTubeCampaignDraftSummarySchema),
	minimumPreservedAdCopyCharacters: Schema.Finite.check(Schema.isInt()).check(
		Schema.isGreaterThan(0),
	),
	playlistLoadStatus: enumWire(["load_error", "ready"]),
	playlists: Schema.mutable(Schema.Array(MobileYouTubeCampaignPlaylistSchema)),
	setupPrereqs: Schema.mutable(
		Schema.Array(MobileYouTubeCampaignSetupPrereqSchema),
	),
	steps: Schema.mutable(
		Schema.Tuple([
			Schema.Literal("content"),
			Schema.Literal("location"),
			Schema.Literal("adCopy"),
			Schema.Literal("budget"),
		]),
	),
	strategies: Schema.mutable(
		Schema.Array(MobileYouTubeCampaignStrategyOptionSchema),
	),
});

export const MobileYouTubeCampaignVideoSchema = Schema.Struct({
	durationSeconds: nullableWire(
		Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThanOrEqualTo(0)),
	),
	isPromoted: Schema.Boolean,
	publishedAt: nullableWire(WireIsoDateTime()),
	thumbnailUrl: nullableWire(WireUrl),
	title: Schema.String,
	videoId: Schema.String,
	viewCount: nullableWire(
		Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThanOrEqualTo(0)),
	),
	views28d: nullableWire(
		Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThanOrEqualTo(0)),
	),
	watchMinutes28d: nullableWire(
		Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThanOrEqualTo(0)),
	),
});

const MobileYouTubeScreeningMatchSchema = Schema.Struct({
	category: enumWire(CHECKED_MODERATION_CATEGORIES),
	score: minWire(Schema.Finite, 0),
});

export const MobileYouTubeCampaignScreeningResponseObjectSchema = Schema.Struct(
	{
		matches: Schema.mutable(Schema.Array(MobileYouTubeScreeningMatchSchema)),
		// Death, Harm & Tragedy alone is warning-only, including above the reject threshold.
		status: enumWire(["clear", "warning", "rejected", "unavailable"]),
		unavailableReason: nullableWire(
			enumWire([
				"language_api_failed",
				"language_api_unauthorized",
				"missing_credentials",
				"transcript_unavailable",
				"video_not_found",
				"request_failed",
			]),
		),
		videoId: Schema.String,
	},
);

const MobileYouTubeCampaignDraftPlaylistSchema = Schema.Struct({
	id: Schema.String,
	itemCount: nullableWire(
		Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThanOrEqualTo(0)),
	),
	thumbnailUrl: nullableWire(WireUrl),
	title: Schema.String,
});

const MobileYouTubeCampaignContentDraftObjectSchema = Schema.Struct({
	playlist: nullableWire(MobileYouTubeCampaignDraftPlaylistSchema),
	screening: nullableWire(MobileYouTubeCampaignScreeningResponseObjectSchema),
	strategy: nullableWire(YouTubeCampaignStrategySchema),
	video: nullableWire(MobileYouTubeCampaignVideoSchema),
});

export const MobileYouTubeCampaignContentDraftSchema =
	MobileYouTubeCampaignContentDraftObjectSchema;

/** @public Published npm API of `@dynamoi/mcp/campaign/youtube-wire`; external consumers may import it. */
export const MobileYouTubeCampaignLocationDraftSchema = Schema.Struct({
	countries: Schema.mutable(
		Schema.Array(
			Schema.Struct({
				code: lengthWire(Schema.String, 2),
				name: minWire(Schema.String, 1),
			}),
		),
	),
	mode: enumWire(["GLOBAL", "COUNTRIES"]),
});

/** @public Published npm API of `@dynamoi/mcp/campaign/youtube-wire`; external consumers may import it. */
export const MobileYouTubeCampaignAdCopyDraftSchema = Schema.Struct({
	adCopy: Schema.String,
	mode: MobileYouTubeCampaignAdCopyModeSchema,
});

export const MobileYouTubeCampaignBudgetDraftSchema = Schema.Struct({
	budgetAmountCents: Schema.Finite.check(Schema.isInt()).check(
		Schema.isGreaterThan(0),
	),
	budgetAmountMinor: optionalWire(MobileMinorAmountSchema),
	budgetType: MobileYouTubeCampaignBudgetTypeSchema,
	currency: optionalWire(MobileCatalogCurrencySchema),
	currencyExponent: optionalWire(MobileCurrencyExponentSchema),
	endDate: nullableWire(WireIsoDate),
	endDateLabel: optionalWire(nullableWire(Schema.String)),
});
