// @generated from shared public contracts. Do not edit.
import { mutableArray } from "../wire-collections.js";
import { NonNegativeInteger, PositiveInteger } from "../integer-wire.js";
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
/** @public Published by the standalone SDK. */
export const YouTubeCampaignStrategySchema = enumWire([
	...YouTubeStrategyKeySchema.literals,
]);

/** @public Published by the standalone SDK. */
export const MobileYouTubeCampaignAdCopyModeSchema = enumWire([
	"assisted",
	"preserve",
]);

/** @public Published by the standalone SDK. */
export const MobileYouTubeCampaignBudgetTypeSchema = enumWire([
	"DAILY",
	"TOTAL",
]);

/** @public Published by the standalone SDK. */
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
	subscribers: nullableWire(NonNegativeInteger),
	thumbnailUrl: nullableWire(WireUrl),
	title: Schema.String,
});

const MobileYouTubeCampaignPlaylistSchema = Schema.Struct({
	id: Schema.String,
	itemCount: nullableWire(NonNegativeInteger),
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
	completedSteps: mutableArray(MobileYouTubeCampaignStepSchema),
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
	availableCountries: mutableArray(
		Schema.Struct({
			code: lengthWire(Schema.String, 2),
			name: minWire(Schema.String, 1),
		}),
	),
	blockingPrereqs: mutableArray(MobileYouTubeCampaignBlockingPrereqSchema),
	budgetPolicy: Schema.Struct({
		currency: MobileCatalogCurrencySchema,
		currencyExponent: optionalWire(MobileCurrencyExponentSchema),
		maximumDailyBudgetCents: NonNegativeInteger,
		maximumDailyBudgetMinor: optionalWire(MobileMinorAmountSchema),
		minimumCampaignDays: PositiveInteger,
		minimumDailyBudgetCents: PositiveInteger,
		minimumDailyBudgetMinor: optionalWire(MobileMinorAmountSchema),
		minimumEndDate: WireIsoDate,
		minimumTotalBudgetCents: PositiveInteger,
		minimumTotalBudgetMinor: optionalWire(MobileMinorAmountSchema),
		dailyMaximumStatus: optionalWire(CampaignDailyMaximumStatusSchema),
	}),
	channel: nullableWire(MobileYouTubeCampaignChannelSchema),
	draft: nullableWire(MobileYouTubeCampaignDraftSummarySchema),
	minimumPreservedAdCopyCharacters: PositiveInteger,
	playlistLoadStatus: enumWire(["load_error", "ready"]),
	playlists: mutableArray(MobileYouTubeCampaignPlaylistSchema),
	setupPrereqs: mutableArray(MobileYouTubeCampaignSetupPrereqSchema),
	steps: Schema.mutable(
		Schema.Tuple([
			Schema.Literal("content"),
			Schema.Literal("location"),
			Schema.Literal("adCopy"),
			Schema.Literal("budget"),
		]),
	),
	strategies: mutableArray(MobileYouTubeCampaignStrategyOptionSchema),
});

/** @public Published by the standalone SDK. */
export const MobileYouTubeCampaignVideoSchema = Schema.Struct({
	durationSeconds: nullableWire(NonNegativeInteger),
	isPromoted: Schema.Boolean,
	publishedAt: nullableWire(WireIsoDateTime()),
	thumbnailUrl: nullableWire(WireUrl),
	title: Schema.String,
	videoId: Schema.String,
	viewCount: nullableWire(NonNegativeInteger),
	views28d: nullableWire(NonNegativeInteger),
	watchMinutes28d: nullableWire(NonNegativeInteger),
});

const MobileYouTubeScreeningMatchSchema = Schema.Struct({
	category: enumWire(CHECKED_MODERATION_CATEGORIES),
	score: minWire(Schema.Finite, 0),
});

/** @public Published by the standalone SDK. */
export const MobileYouTubeCampaignScreeningResponseObjectSchema = Schema.Struct(
	{
		matches: mutableArray(MobileYouTubeScreeningMatchSchema),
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
	itemCount: nullableWire(NonNegativeInteger),
	thumbnailUrl: nullableWire(WireUrl),
	title: Schema.String,
});

const MobileYouTubeCampaignContentDraftObjectSchema = Schema.Struct({
	playlist: nullableWire(MobileYouTubeCampaignDraftPlaylistSchema),
	screening: nullableWire(MobileYouTubeCampaignScreeningResponseObjectSchema),
	strategy: nullableWire(YouTubeCampaignStrategySchema),
	video: nullableWire(MobileYouTubeCampaignVideoSchema),
});

/** @public Published by the standalone SDK. */
export const MobileYouTubeCampaignContentDraftSchema =
	MobileYouTubeCampaignContentDraftObjectSchema;

/** @public Published npm API of `@dynamoi/mcp/campaign/youtube-wire`; external consumers may import it. */
export const MobileYouTubeCampaignLocationDraftSchema = Schema.Struct({
	countries: mutableArray(
		Schema.Struct({
			code: lengthWire(Schema.String, 2),
			name: minWire(Schema.String, 1),
		}),
	),
	mode: enumWire(["GLOBAL", "COUNTRIES"]),
});

/** @public Published npm API of `@dynamoi/mcp/campaign/youtube-wire`; external consumers may import it. */
export const MobileYouTubeCampaignAdCopyDraftSchema = Schema.Struct({
	adCopy: Schema.String,
	mode: MobileYouTubeCampaignAdCopyModeSchema,
});

/** @public Published by the standalone SDK. */
export const MobileYouTubeCampaignBudgetDraftSchema = Schema.Struct({
	budgetAmountCents: PositiveInteger,
	budgetAmountMinor: optionalWire(MobileMinorAmountSchema),
	budgetType: MobileYouTubeCampaignBudgetTypeSchema,
	currency: optionalWire(MobileCatalogCurrencySchema),
	currencyExponent: optionalWire(MobileCurrencyExponentSchema),
	endDate: nullableWire(WireIsoDate),
	endDateLabel: optionalWire(nullableWire(Schema.String)),
});
