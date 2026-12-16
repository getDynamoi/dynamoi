import {
	enumWire,
	recordWire,
	nullableWire,
	WireUuid,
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
import {
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_COPY_HASH,
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_VERSION,
	TOTAL_BUDGET_FUNDING_CONSENT_COPY_HASH,
	TOTAL_BUDGET_FUNDING_CONSENT_VERSION,
} from "./funding-consent.js";

const prospectiveFundingConsentCopyHash =
		PROSPECTIVE_BUDGET_FUNDING_CONSENT_COPY_HASH,
	prospectiveFundingConsentVersion = PROSPECTIVE_BUDGET_FUNDING_CONSENT_VERSION;

const totalFundingConsentCopyHash = TOTAL_BUDGET_FUNDING_CONSENT_COPY_HASH,
	totalFundingConsentVersion = TOTAL_BUDGET_FUNDING_CONSENT_VERSION;

export const YOUTUBE_CAMPAIGN_STRATEGIES_RESOURCE_URI =
	"dynamoi://youtube/campaign-strategies";

export const YouTubeStrategyKeySchema = enumWire([
	"CHEAPEST_VIEWS",
	"ORGANIC_VIEWS",
	"SUBSCRIBERS",
	"ORGANIC_VIEWS_AND_SUBSCRIBERS",
	"ADSENSE_ROI",
]);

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

const UserIntentSummarySchema = optionalWire(
	maxWire(trimWire(Schema.String), 500),
);

export const YouTubeStrategySchema = YouTubeStrategyKeySchema.annotate({
	description: `YouTube campaign strategy. Labels for users: CHEAPEST_VIEWS = Views, ORGANIC_VIEWS = Watch Time, SUBSCRIBERS = Subscribers, ORGANIC_VIEWS_AND_SUBSCRIBERS = Channel Growth (default for non-monetized channels), ADSENSE_ROI = Revenue (monetized channels only).`,
});

export const LocationTargetSchema = strictWire(
	Schema.Struct({
		code: maxWire(minWire(trimWire(Schema.String), 1), 8),
		name: maxWire(minWire(trimWire(Schema.String), 1), 120),
	}),
);

export const YouTubeEntriesSchema = maxWire(
	minWire(
		Schema.mutable(
			Schema.Array(
				strictWire(
					Schema.Struct({
						playlistId: optionalWire(
							maxWire(minWire(trimWire(Schema.String), 1), 128),
						),
						videoId: maxWire(minWire(trimWire(Schema.String), 1), 128),
					}),
				),
			),
		),
		1,
	),
	10,
);

export function validateYouTubeEntries(
	data: {
		youtubeEntries?: (typeof YouTubeEntriesSchema)["Type"] | undefined;
		youtubeVideoId?: string | undefined;
		youtubePlaylistId?: string | undefined;
		youtubeStrategy?: string | undefined;
	},
	ctx: {
		addIssue: (issue: {
			code: "custom";
			message: string;
			path: (string | number)[];
		}) => void;
	},
) {
	if (data.youtubeEntries && (data.youtubeVideoId || data.youtubePlaylistId)) {
		ctx.addIssue({
			code: "custom",
			message:
				"Use youtubeEntries or youtubeVideoId/youtubePlaylistId, not both",
			path: ["youtubeEntries"],
		});
	}
	if (data.youtubeEntries && data.youtubeStrategy !== "CHEAPEST_VIEWS") {
		data.youtubeEntries.forEach((entry, index) => {
			if (!entry.playlistId) {
				ctx.addIssue({
					code: "custom",
					message:
						"playlistId is required unless youtubeStrategy is CHEAPEST_VIEWS",
					path: ["youtubeEntries", index, "playlistId"],
				});
			}
		});
	}
	if (
		data.youtubeEntries &&
		data.youtubeStrategy === "CHEAPEST_VIEWS" &&
		data.youtubeEntries.length > 1
	) {
		ctx.addIssue({
			code: "custom",
			message: "Views campaigns support one promoted video.",
			path: ["youtubeEntries"],
		});
	}
}

export const totalFundingConsentFields = {
	acceptedTotalConsentCopyHash: optionalWire(
		Schema.Literal(totalFundingConsentCopyHash).annotate({
			description: "Accepted for older clients; ignored.",
		}),
	),
	acceptedTotalConsentVersion: optionalWire(
		Schema.Literal(totalFundingConsentVersion),
	),
};

/** @public Published npm API of `@dynamoi/mcp/campaign/submission`; external consumers may import it. */
export const DynamoiLaunchCampaignInputSchema = superRefineWire(
	strictWire(
		Schema.Struct({
			acceptedConsentCopyHash: optionalWire(
				Schema.Literal(prospectiveFundingConsentCopyHash),
			),
			acceptedConsentVersion: optionalWire(
				Schema.Literal(prospectiveFundingConsentVersion),
			),
			...totalFundingConsentFields,
			// Creative
			adCopy: optionalWire(maxWire(trimWire(Schema.String), 500)),
			appleMusicUrl: optionalWire(
				maxWire(minWire(trimWire(Schema.String), 1), 500),
			),
			artistId: formatWire(Schema.String, WireUuid),
			authorizeAutomaticDailyFunding: optionalWire(
				Schema.Literal(true).annotate({
					description: "Accepted for older clients; ignored.",
				}),
			),
			// Budget
			budgetAmount: Schema.Finite.check(Schema.isFinite())
				.check(Schema.isGreaterThan(0))
				.annotate({
					description:
						"Budget in the artist's commercial currency (major units; use only exact minor units).",
				}),
			budgetSplits: recordWire(
				enumWire(["META", "GOOGLE"]),
				maxWire(minWire(Schema.Finite.check(Schema.isInt()), 0), 100),
			),
			budgetType: enumWire(["DAILY", "TOTAL"]),
			campaignType: enumWire(["SMART_CAMPAIGN", "YOUTUBE"]),
			// Idempotency (client-generated UUID)
			clientRequestId: formatWire(Schema.String, WireUuid),
			// Content
			contentTitle: maxWire(minWire(trimWire(Schema.String), 1), 160),
			contentType: enumWire(["TRACK", "ALBUM", "PLAYLIST", "VIDEO"]),
			endDate: optionalWire(
				IsoCalendarDateSchema.annotate({ description: "Last day ads run" }),
			),
			// Targeting
			locationTargets: optionalWire(
				Schema.mutable(Schema.Array(LocationTargetSchema)),
			),
			// Smart Campaign creative selection (existing assets only in Phase 3)
			mediaAssetIds: optionalWire(
				Schema.mutable(Schema.Array(formatWire(Schema.String, WireUuid))),
			),
			spotifyUrl: optionalWire(
				maxWire(minWire(trimWire(Schema.String), 1), 500),
			),
			useAiGeneratedCopy: optionalWire(Schema.Boolean),
			userIntentSummary: UserIntentSummarySchema,
			youtubeEntries: optionalWire(YouTubeEntriesSchema),
			// YouTube content (same choices as the app's YouTube campaign setup)
			youtubePlaylistId: optionalWire(
				maxWire(minWire(trimWire(Schema.String), 1), 128),
			),
			youtubeStrategy: optionalWire(YouTubeStrategySchema),
			youtubeVideoId: optionalWire(
				maxWire(minWire(trimWire(Schema.String), 1), 128),
			),
		}),
	),
	(data, ctx) => {
		const sum = Object.values(data.budgetSplits ?? {}).reduce(
			(acc, v) => acc + (Number.isFinite(v) ? v : 0),
			0,
		);
		if (!(sum > 0)) {
			ctx.addIssue({
				code: "custom",
				message: "budgetSplits must allocate at least one platform",
				path: ["budgetSplits"],
			});
		}
		// Require splits to sum to ~100 for predictable intent.
		if (sum > 0 && Math.abs(sum - 100) > 0.01) {
			ctx.addIssue({
				code: "custom",
				message: "budgetSplits must sum to 100",
				path: ["budgetSplits"],
			});
		}
		if (data.campaignType === "SMART_CAMPAIGN") {
			if (!data.mediaAssetIds || data.mediaAssetIds.length === 0) {
				ctx.addIssue({
					code: "custom",
					message: "mediaAssetIds is required for SMART_CAMPAIGN",
					path: ["mediaAssetIds"],
				});
			}
			if (!("META" in data.budgetSplits) || data.budgetSplits.META <= 0) {
				ctx.addIssue({
					code: "custom",
					message: "SMART_CAMPAIGN requires a META budget split > 0",
					path: ["budgetSplits", "META"],
				});
			}
			// Smart Campaigns are Meta-only today. Keep the public contract accurate.
			if (data.budgetSplits.GOOGLE && data.budgetSplits.GOOGLE > 0) {
				ctx.addIssue({
					code: "custom",
					message: "SMART_CAMPAIGN does not support GOOGLE budget splits",
					path: ["budgetSplits", "GOOGLE"],
				});
			}
		}
		if (data.campaignType === "YOUTUBE") {
			validateYouTubeEntries(data, ctx);
			if (!(data.youtubeVideoId || data.youtubeEntries)) {
				ctx.addIssue({
					code: "custom",
					message: "youtubeVideoId is required for YOUTUBE",
					path: ["youtubeVideoId"],
				});
			}
			if (!data.youtubeStrategy) {
				ctx.addIssue({
					code: "custom",
					message: "youtubeStrategy is required for YOUTUBE",
					path: ["youtubeStrategy"],
				});
			}
			if (
				data.youtubeStrategy &&
				data.youtubeStrategy !== "CHEAPEST_VIEWS" &&
				!data.youtubePlaylistId &&
				!data.youtubeEntries
			) {
				ctx.addIssue({
					code: "custom",
					message:
						"youtubePlaylistId is required for YOUTUBE unless youtubeStrategy is CHEAPEST_VIEWS",
					path: ["youtubePlaylistId"],
				});
			}
			if (data.contentType !== "VIDEO") {
				ctx.addIssue({
					code: "custom",
					message: "contentType must be VIDEO for YOUTUBE",
					path: ["contentType"],
				});
			}
			if (!("GOOGLE" in data.budgetSplits) || data.budgetSplits.GOOGLE <= 0) {
				ctx.addIssue({
					code: "custom",
					message: "YOUTUBE requires a GOOGLE budget split > 0",
					path: ["budgetSplits", "GOOGLE"],
				});
			}
			// YouTube campaigns are Google-only today.
			if (data.budgetSplits.META && data.budgetSplits.META > 0) {
				ctx.addIssue({
					code: "custom",
					message: "YOUTUBE does not support META budget splits",
					path: ["budgetSplits", "META"],
				});
			}
		}
	},
);

export const SmartCampaignRecoverySelectionSchema = Schema.Struct({
	id: Schema.String,
	kind: Schema.String,
});

export const SmartCampaignRecoverySchema = Schema.Struct({
	actions: Schema.mutable(Schema.Array(Schema.String)),
	affectedSelection: nullableWire(SmartCampaignRecoverySelectionSchema),
	kind: Schema.String,
	occurredAt: Schema.String,
	reasonCode: optionalWire(Schema.String),
	retryAfter: nullableWire(Schema.String),
	stage: Schema.String,
});

export const SmartCampaignLaunchProjectionSchema = Schema.Struct({
	recovery: optionalWire(SmartCampaignRecoverySchema),
	validationCode: optionalWire(Schema.String),
	validationStage: optionalWire(Schema.String),
});

export const SMART_CAMPAIGN_SUBMISSION_CONTRACT = {
	capabilityId: "smart_campaign_submission",
	kind: "command",
	version: 1,
	mcp: {
		definition: {
			description: `SMART_CAMPAIGN returns only a human-gated workspace handoff: it never saves these supplied compatibility fields, launches, authorizes funding or charges. Finish the current saved draft and confirm submission in that human flow. The following launch and funding instructions apply only to YOUTUBE. Use YOUTUBE only when the user explicitly wants to start its launch workflow. Ads are not necessarily live until the returned delivery state is ACTIVE. Every budget is funded from credit first, then prepaid funds, then the saved card. YOUTUBE campaigns require youtubeStrategy and either legacy youtubeVideoId/youtubePlaylistId or ordered youtubeEntries (up to 10 videoId/playlistId pairs); playlistId is optional for CHEAPEST_VIEWS, which supports one video. After a successful launch, answer from the returned campaign details directly instead of chaining more tools unless the user explicitly asked for more.`,
			destructiveHint: true,
			idempotentHint: true,
			name: "dynamoi_launch_campaign",
			openWorldHint: true,
			readOnlyHint: false,
			schema: DynamoiLaunchCampaignInputSchema,
			profiles: { full: "advertised", directory: "excluded" },
			title: "Start Campaign Launch Workflow",
		},
		directoryReason:
			"Agent Smart submission is a human-gated handoff; launch and funding remain outside the directory.",
		scopes: ["dynamoi:read", "dynamoi:campaign.launch"],
	},
	youtubeStrategyKeySchema: YouTubeStrategyKeySchema,
	youtubeStrategiesResourceUri: YOUTUBE_CAMPAIGN_STRATEGIES_RESOURCE_URI,
	totalFundingConsentFields,
	recoverySelectionSchema: SmartCampaignRecoverySelectionSchema,
	recoverySchema: SmartCampaignRecoverySchema,
	launchProjectionSchema: SmartCampaignLaunchProjectionSchema,
} as const;
