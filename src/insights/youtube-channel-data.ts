// @generated from shared public contracts. Do not edit.
import { strictStruct, mutableArray } from "../wire-collections.js";
import { addWireIssue } from "../shared-schemas.js";
import {
	enumWire,
	nullableWire,
	recordWire,
	WireUuid,
	extendWire,
	maxWire,
	minWire,
	omitWire,
	optionalWire,
	refineWire,
	strictWire,
	superRefineWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import {
	SMART_CAMPAIGN_SUBMISSION_CONTRACT,
	YouTubeStrategyKeySchema,
} from "../campaign/submission.js";

/** @public Published by the standalone SDK. */
export const MOBILE_YOUTUBE_CHANNEL_DATASETS = [
	"channel_daily",
	"video_daily",
	"country_daily",
	"traffic_source_daily",
	"search_term_daily",
	"subscribed_status_daily",
	"device_daily",
	"operating_system_daily",
	"playback_location_daily",
	"creator_content_type_daily",
	"video_catalog",
] as const;

/** @public Published by the standalone SDK. */
export const MOBILE_YOUTUBE_CHANNEL_DATA_DEFAULT_LIMIT = 500;

/** @public Published by the standalone SDK. */
export const MOBILE_YOUTUBE_CHANNEL_DATA_MAX_LIMIT = 1000;

/** @public Published by the standalone SDK. */
export const MOBILE_YOUTUBE_CHANNEL_DATA_MAX_RANGE_DAYS = 400;

/** @public Published by the standalone SDK. */
export const MOBILE_YOUTUBE_CHANNEL_DATA_MAX_VIDEO_IDS = 50;

/** @public Published by the standalone SDK. */
export const MobileYouTubeChannelDatasetSchema = enumWire(
	MOBILE_YOUTUBE_CHANNEL_DATASETS,
);

/** @public Published by the standalone SDK. */
export function inclusiveDaySpan(start: string, end: string): number {
	const startMs = Date.parse(`${start}T00:00:00.000Z`);
	const endMs = Date.parse(`${end}T00:00:00.000Z`);
	return Math.round((endMs - startMs) / 86400000) + 1;
}

/** @public Published by the standalone SDK. */
export const nullableString = nullableWire(Schema.String);

/** @public Published by the standalone SDK. */
export const nullableInt = nullableWire(Schema.Finite.check(Schema.isInt()));

/** @public Published by the standalone SDK. */
export const nullableNumber = nullableWire(Schema.Finite);

/** @public Published by the standalone SDK. */
export const MobileYouTubeChannelDataCoverageSchema = Schema.Struct({
	// Optional for shipped clients and older served responses; native never infers these decisions.
	freshness: optionalWire(enumWire(["empty", "stale", "pending", "current"])),
	undeliveredDayCount: optionalWire(
		minWire(Schema.Finite.check(Schema.isInt()), 0),
	),
	datasetLatestDay: nullableString,
	latestCompleteDay: Schema.String,
	missingDays: mutableArray(Schema.String),
	observedThroughDay: nullableString,
	placeholderDays: mutableArray(Schema.String),
	requestedEndDate: Schema.String,
	requestedStartDate: Schema.String,
	revenueThroughDay: nullableString,
});

/** @public Published by the standalone SDK. */
export const MobileYouTubeChannelDataPromotedVideoSchema = Schema.Struct({
	playlistId: nullableString,
	videoId: Schema.String,
});

/** @public Published by the standalone SDK. */
export const MobileYouTubeChannelDataCampaignSchema = Schema.Struct({
	campaignId: Schema.String,
	createdAt: Schema.String,
	endDate: nullableString,
	promotedVideos: mutableArray(MobileYouTubeChannelDataPromotedVideoSchema),
	status: nullableString,
	strategyKey: YouTubeStrategyKeySchema,
	title: nullableString,
});

/** @public Published by the standalone SDK. */
export const MobileYouTubeAdsenseFormatSchema = Schema.Struct({
	revenueUsd: nullableNumber,
	/** AdSense per 1,000 views. */
	rpmUsd: nullableNumber,
	views: nullableInt,
});

/** @public Published by the standalone SDK. */
export const MobileYouTubeAdsenseFormatsSchema = Schema.Struct({
	longForm: MobileYouTubeAdsenseFormatSchema,
	shorts: MobileYouTubeAdsenseFormatSchema,
	throughDay: Schema.String,
});

/** @public Published by the standalone SDK. */
export const MobileYouTubeAdsenseRecoverySchema = Schema.Struct({
	/** The extra exceeds `swingUsd`, the baseline's usual swings. */
	aboveSwing: nullableWire(Schema.Boolean),
	billedUsd: nullableNumber,
	/** Building: campaign days reported against the days needed. */
	daysCounted: nullableInt,
	daysNeeded: nullableInt,
	/** Measured signed extra AdSense over billed budget; null when unavailable. */
	earnedBack: nullableNumber,
	incrementalUsd: nullableNumber,
	sinceDay: nullableString,
	state: enumWire(["ready", "building", "unavailable"]),
	swingUsd: nullableNumber,
	throughDay: nullableString,
	unavailableReason: nullableWire(
		enumWire(["baseline", "billing", "no_campaign", "read_failed"]),
	),
});

/** @public Published by the standalone SDK. */
export const MobileYouTubeAdsenseCampaignSchema = Schema.Struct({
	billedUsd: Schema.Finite,
	campaignId: Schema.String,
	countsThroughDay: nullableString,
	daysToGo: nullableInt,
	earnedBack: nullableNumber,
	incrementalUsd: nullableNumber,
	status: enumWire(["counting", "final", "unmeasured"]),
	title: nullableString,
});

/** @public Published by the standalone SDK. */
export const MobileYouTubeAdsenseCountrySchema = Schema.Struct({
	adsensePerAdPlaybackUsd: nullableNumber,
	code: Schema.String,
	name: nullableString,
	peerAdsensePerAdPlaybackUsd: nullableNumber,
	/** This channel's rate over the peer rate, less one. */
	peerDelta: nullableNumber,
	revenueUsd: Schema.Finite,
	targeted: Schema.Boolean,
});

/** @public Published by the standalone SDK. */
export const MobileYouTubeAdsenseSchema = Schema.Struct({
	campaigns: mutableArray(MobileYouTubeAdsenseCampaignSchema),
	countries: mutableArray(MobileYouTubeAdsenseCountrySchema),
	formats: nullableWire(MobileYouTubeAdsenseFormatsSchema),
	/** Null without a YouTube campaign. */
	recovery: nullableWire(MobileYouTubeAdsenseRecoverySchema),
	/** Selected dashboard window for formats and countries; recovery retains its own dates. */
	windowDays: optionalWire(Schema.Finite.check(Schema.isInt())),
	windowFromDay: optionalWire(Schema.String),
	windowThroughDay: optionalWire(Schema.String),
});

const YouTubeAdsenseSchema = strictWire(
	extendWire(MobileYouTubeAdsenseSchema, {
		campaigns: mutableArray(strictWire(MobileYouTubeAdsenseCampaignSchema)),
		countries: mutableArray(strictWire(MobileYouTubeAdsenseCountrySchema)),
		formats: nullableWire(
			strictStruct({
				...MobileYouTubeAdsenseFormatsSchema.fields,
				longForm: strictWire(MobileYouTubeAdsenseFormatSchema),
				shorts: strictWire(MobileYouTubeAdsenseFormatSchema),
			}),
		),
		recovery: nullableWire(strictWire(MobileYouTubeAdsenseRecoverySchema)),
		windowDays: Schema.Finite.check(Schema.isInt()),
		windowFromDay: Schema.String,
		windowThroughDay: Schema.String,
	}),
);

export const YouTubeChannelDataSchema = strictStruct({
	adsense: nullableWire(YouTubeAdsenseSchema),
	adsenseNote: Schema.String,
	artistId: Schema.String,
	campaigns: mutableArray(
		strictStruct({
			...omitWire(MobileYouTubeChannelDataCampaignSchema, {
				strategyKey: true,
				title: true,
			}).fields,
			promotedVideos: mutableArray(
				strictWire(MobileYouTubeChannelDataPromotedVideoSchema),
			),
			strategy: strictStruct({
				key: SMART_CAMPAIGN_SUBMISSION_CONTRACT.youtubeStrategyKeySchema,
				label: Schema.String,
			}),
			title: MobileYouTubeChannelDataCampaignSchema.fields.title,
		}),
	),
	channelId: Schema.String,
	channelName: nullableWire(Schema.String),
	coverage: strictStruct({
		datasetLatestDay:
			MobileYouTubeChannelDataCoverageSchema.fields.datasetLatestDay,
		latestCompleteDay:
			MobileYouTubeChannelDataCoverageSchema.fields.latestCompleteDay,
		missingDays: MobileYouTubeChannelDataCoverageSchema.fields.missingDays,
		note: Schema.String,
		observedThroughDay:
			MobileYouTubeChannelDataCoverageSchema.fields.observedThroughDay,
		placeholderDays:
			MobileYouTubeChannelDataCoverageSchema.fields.placeholderDays,
		requestedEndDate:
			MobileYouTubeChannelDataCoverageSchema.fields.requestedEndDate,
		requestedStartDate:
			MobileYouTubeChannelDataCoverageSchema.fields.requestedStartDate,
		revenueThroughDay:
			MobileYouTubeChannelDataCoverageSchema.fields.revenueThroughDay,
	}),
	dataLagNote: Schema.String,
	dataset: MobileYouTubeChannelDatasetSchema,
	nextCursor: optionalWire(Schema.String),
	notAvailable: mutableArray(Schema.String),
	rowCount: minWire(Schema.Finite.check(Schema.isInt()), 0),
	rows: optionalWire(
		mutableArray(
			recordWire(
				Schema.String,
				Schema.Union([
					Schema.String,
					Schema.Finite,
					Schema.Boolean,
					Schema.Null,
				]),
			),
		),
	),
	source: strictStruct({ attribution: Schema.String, name: Schema.String }),
	strategyGuideResource: optionalWire(Schema.String),
	summary: Schema.String,
});

const IsoCalendarDateSchema = refineWire(
	Schema.String.check(
		Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/, {
			toJsonSchema: () => ({ pattern: /^\d{4}-\d{2}-\d{2}$/.source }),
		}),
	),
	(value) => {
		const date = new Date(`${value}T00:00:00.000Z`);
		return (
			Number.isFinite(date.getTime()) &&
			date.toISOString().slice(0, 10) === value
		);
	},
	{ message: "must be a valid calendar date" },
);

const ToolFormatSchema = enumWire(["json", "summary"]);

const YouTubeVideoIdSchema = Schema.String.check(
	Schema.isPattern(/^[A-Za-z0-9_-]{11}$/, {
		toJsonSchema: () => ({ pattern: /^[A-Za-z0-9_-]{11}$/.source }),
		...{
			message: "must be an 11-character video ID",
		},
	}),
);

/** @public Published by the standalone SDK. */
export const DynamoiGetYouTubeChannelDataInputSchema = superRefineWire(
	strictStruct({
		artistId: formatWire(Schema.String, WireUuid),
		cursor: optionalWire(maxWire(minWire(Schema.String, 1), 1000)),
		dataset: MobileYouTubeChannelDatasetSchema,
		endDate: IsoCalendarDateSchema,
		format: optionalWire(ToolFormatSchema),
		limit: optionalWire(
			maxWire(
				minWire(Schema.Finite.check(Schema.isInt()), 1),
				MOBILE_YOUTUBE_CHANNEL_DATA_MAX_LIMIT,
			),
		),
		startDate: IsoCalendarDateSchema,
		videoIds: optionalWire(
			maxWire(
				minWire(mutableArray(YouTubeVideoIdSchema), 1),
				MOBILE_YOUTUBE_CHANNEL_DATA_MAX_VIDEO_IDS,
			),
		),
	}),
	(data, ctx) => {
		if (data.startDate > data.endDate) {
			addWireIssue(ctx, "startDate must be on or before endDate", "startDate");
		} else if (
			inclusiveDaySpan(data.startDate, data.endDate) >
			MOBILE_YOUTUBE_CHANNEL_DATA_MAX_RANGE_DAYS
		) {
			addWireIssue(
				ctx,
				`The date range can cover at most ${MOBILE_YOUTUBE_CHANNEL_DATA_MAX_RANGE_DAYS} days`,
				"endDate",
			);
		}
		if (
			data.videoIds &&
			data.dataset !== "video_daily" &&
			data.dataset !== "video_catalog"
		) {
			addWireIssue(
				ctx,
				"videoIds only applies to video_daily and video_catalog",
				"videoIds",
			);
		}
	},
);

export const YOUTUBE_CHANNEL_DATA_CONTRACT = {
	capabilityId: "youtube_channel_data",
	kind: "query",
	defaultLimit: MOBILE_YOUTUBE_CHANNEL_DATA_DEFAULT_LIMIT,
	mcp: {
		definition: {
			description:
				"Use this for \"how is my YouTube channel doing?\" or \"what is growing my channel?\" once a channel is linked. Use this to analyze an artist's own connected YouTube channel's estimated ad revenue to inform AdSense strategy and channel growth, alongside subscribers, views, watch time or country, device and subscribed-status breakdowns: paged channel data from the YouTube Analytics warehouse or explicitly qualified synthetic/sample data. Pick one dataset: channel_daily (views, watch time, subscribers gained and lost, likes, shares, playlist starts, estimated revenue, ad revenue, gross revenue, monetized playbacks, CPM and playback-based CPM), video_daily (per-video metrics with titles; filter with videoIds), country_daily, traffic_source_daily, search_term_daily (YouTube search terms for the whole channel), subscribed_status_daily, device_daily, operating_system_daily, playback_location_daily, creator_content_type_daily, or video_catalog (video titles and publish dates). traffic_source_daily rows with source ADVERTISING carry trafficClass=paid and every other source carries trafficClass=organic, but that label only groups sources and is not organic proof: ad clicks that land in a playlist are credited mostly to PLAYLIST and SUBSCRIBER, so trafficClass=organic rows include ad sessions. Organic lift is growth in sources ads do not touch (YT_SEARCH, RELATED_VIDEO, browse features) or lift that persists after spend stops. Warehouse data is observed on the channel, not attributed to any campaign. Preserve the returned source, coverage, freshness, and synthetic/sample qualifications; do not treat synthetic/sample data as observed channel results, campaign attribution, or actual earnings/payouts. Treat returned ad revenue as estimated revenue, not an AdSense payout. The first page of any dataset (including format=summary) also carries one adsense block, the same figures the Dynamoi dashboard and app show: formats (long-form versus Shorts AdSense revenue and RPM), recovery and campaigns (incremental AdSense since each campaign and whether it earned back the billed amount), and countries (the channel's own AdSense per ad playback by country). It is estimated, not a payout, and covers windowFromDay to windowThroughDay, which is not always the requested range: compare against those fields. recovery.state building or unavailable and null figures mean unknown, never zero; adsense is null outside the YouTube Partner Program, on later pages, or when temporarily unavailable (adsenseNote explains). Compare periods yourself and use the campaigns block (dates, strategy, promoted videos) as context. YouTube data arrives about 2-3 days late and revenue can lag further: check coverage before comparing, and treat placeholderDays and missingDays as unknown, never zero. Not available yet: audience demographics, per-video traffic sources and per-video search terms. Needs a connected channel; a channel that must be reconnected is refused. Returns no ad spend. Before judging a campaign's strategy, read the strategyGuide from dynamoi_get_campaign. Page with nextCursor; format=summary returns only the summary, coverage and adsense.",
			destructiveHint: false,
			name: "dynamoi_get_youtube_channel_data",
			openWorldHint: false,
			profiles: { directory: "advertised", full: "advertised" },
			readOnlyHint: true,
			schema: DynamoiGetYouTubeChannelDataInputSchema,
			title: "Get YouTube Channel Data",
		},
		directoryReason: "Read-only observed channel data is directory-safe.",
		scopes: ["dynamoi:read"],
	},
	version: 1,
} as const;
