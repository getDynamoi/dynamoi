// @generated from shared public contracts. Do not edit.
import { launchFundingReviewFields } from "./funding-preview.js";
import { strictStruct, mutableArray } from "../wire-collections.js";
import {
	addWireIssue,
	UserIntentSummarySchema,
	IsoCalendarDateSchema as CalendarDate,
} from "../shared-schemas.js";
import {
	enumWire,
	recordWire,
	nullableWire,
	WireUuid,
	maxWire,
	minWire,
	optionalWire,
	superRefineWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import {
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_V7_COPY_HASH,
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_COPY_HASH,
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_V7_VERSION,
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_VERSION,
	TOTAL_BUDGET_FUNDING_CONSENT_V3_COPY_HASH,
	TOTAL_BUDGET_FUNDING_CONSENT_COPY_HASH,
	TOTAL_BUDGET_FUNDING_CONSENT_V3_VERSION,
	TOTAL_BUDGET_FUNDING_CONSENT_VERSION,
} from "./funding-consent.js";

const prospectiveFundingConsentCopyHash =
		PROSPECTIVE_BUDGET_FUNDING_CONSENT_COPY_HASH,
	prospectiveFundingConsentVersion = PROSPECTIVE_BUDGET_FUNDING_CONSENT_VERSION;

const totalFundingConsentCopyHash = TOTAL_BUDGET_FUNDING_CONSENT_COPY_HASH,
	totalFundingConsentVersion = TOTAL_BUDGET_FUNDING_CONSENT_VERSION;

/** @public Published by the standalone SDK. */
export const YOUTUBE_CAMPAIGN_STRATEGIES_RESOURCE_URI =
	"dynamoi://youtube/campaign-strategies";

export const YouTubeStrategyKeySchema = enumWire([
	"CHEAPEST_VIEWS",
	"ORGANIC_VIEWS",
	"SUBSCRIBERS",
]);

export const IsoCalendarDateSchema = CalendarDate;

export const YouTubeStrategySchema = YouTubeStrategyKeySchema.annotate({
	description:
		"Choose one YouTube goal. CHEAPEST_VIEWS means Maximize Views, ORGANIC_VIEWS means Organic Views (default), and SUBSCRIBERS means Subscribers.",
});

export const LocationTargetSchema = strictStruct({
	code: maxWire(minWire(trimWire(Schema.String), 1), 8),
	name: maxWire(minWire(trimWire(Schema.String), 1), 120),
});

/** @public Published by the standalone SDK. */
export const YouTubeEntriesSchema = maxWire(
	minWire(
		mutableArray(
			strictStruct({
				playlistId: optionalWire(
					maxWire(minWire(trimWire(Schema.String), 1), 128),
				),
				videoId: maxWire(minWire(trimWire(Schema.String), 1), 128),
			}),
		),
		1,
	),
	10,
);

/** @public Published by the standalone SDK. */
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
		addWireIssue(
			ctx,
			"Use youtubeEntries or youtubeVideoId/youtubePlaylistId, not both",
			"youtubeEntries",
		);
	}
	if (data.youtubeEntries && data.youtubeStrategy !== "CHEAPEST_VIEWS") {
		data.youtubeEntries.forEach((entry, index) => {
			if (!entry.playlistId) {
				addWireIssue(
					ctx,
					"playlistId is required unless youtubeStrategy is CHEAPEST_VIEWS",
					"youtubeEntries",
					index,
					"playlistId",
				);
			}
		});
	}
	if (
		data.youtubeEntries &&
		data.youtubeStrategy === "CHEAPEST_VIEWS" &&
		data.youtubeEntries.length > 1
	) {
		addWireIssue(
			ctx,
			"Views campaigns support one promoted video.",
			"youtubeEntries",
		);
	}
}

/** @public Published by the standalone SDK. */
export const totalFundingConsentFields = {
	acceptedTotalConsentCopyHash: optionalWire(
		enumWire([
			TOTAL_BUDGET_FUNDING_CONSENT_V3_COPY_HASH,
			totalFundingConsentCopyHash,
		]).annotate({
			description: "Accepted for older clients; ignored.",
		}),
	),
	acceptedTotalConsentVersion: optionalWire(
		enumWire([
			TOTAL_BUDGET_FUNDING_CONSENT_V3_VERSION,
			totalFundingConsentVersion,
		]),
	),
};

/** @public Published npm API of `@dynamoi/mcp/campaign/submission`; external consumers may import it. */
export const DynamoiLaunchCampaignInputSchema = superRefineWire(
	strictStruct({
		...launchFundingReviewFields,
		acceptedConsentCopyHash: optionalWire(
			enumWire([
				PROSPECTIVE_BUDGET_FUNDING_CONSENT_V7_COPY_HASH,
				prospectiveFundingConsentCopyHash,
			]),
		),
		acceptedConsentVersion: optionalWire(
			enumWire([
				PROSPECTIVE_BUDGET_FUNDING_CONSENT_V7_VERSION,
				prospectiveFundingConsentVersion,
			]),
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
		campaignType: enumWire(["SMART_CAMPAIGN"]),
		// Idempotency (client-generated UUID)
		clientRequestId: formatWire(Schema.String, WireUuid),
		// Content
		contentTitle: maxWire(minWire(trimWire(Schema.String), 1), 160),
		contentType: enumWire(["TRACK", "ALBUM", "PLAYLIST", "VIDEO"]),
		endDate: optionalWire(
			IsoCalendarDateSchema.annotate({ description: "Last day ads run" }),
		),
		// Targeting
		locationTargets: optionalWire(mutableArray(LocationTargetSchema)),
		// Smart Campaign creative selection (existing assets only in Phase 3)
		mediaAssetIds: optionalWire(
			mutableArray(formatWire(Schema.String, WireUuid)),
		),
		spotifyUrl: optionalWire(maxWire(minWire(trimWire(Schema.String), 1), 500)),
		useAiGeneratedCopy: optionalWire(Schema.Boolean),
		userIntentSummary: UserIntentSummarySchema,
	}),
	(data, ctx) => {
		const sum = Object.values(data.budgetSplits ?? {}).reduce(
			(acc, v) => acc + (Number.isFinite(v) ? v : 0),
			0,
		);
		if (!(sum > 0)) {
			addWireIssue(
				ctx,
				"budgetSplits must allocate at least one platform",
				"budgetSplits",
			);
		}
		// Require splits to sum to ~100 for predictable intent.
		if (sum > 0 && Math.abs(sum - 100) > 0.01) {
			addWireIssue(ctx, "budgetSplits must sum to 100", "budgetSplits");
		}
		if (data.campaignType === "SMART_CAMPAIGN") {
			if (!data.mediaAssetIds || data.mediaAssetIds.length === 0) {
				addWireIssue(
					ctx,
					"mediaAssetIds is required for SMART_CAMPAIGN",
					"mediaAssetIds",
				);
			}
			if (!("META" in data.budgetSplits) || data.budgetSplits.META <= 0) {
				addWireIssue(
					ctx,
					"SMART_CAMPAIGN requires a META budget split > 0",
					"budgetSplits",
					"META",
				);
			}
			// Smart Campaigns are Meta-only today. Keep the public contract accurate.
			if (data.budgetSplits.GOOGLE && data.budgetSplits.GOOGLE > 0) {
				addWireIssue(
					ctx,
					"SMART_CAMPAIGN does not support GOOGLE budget splits",
					"budgetSplits",
					"GOOGLE",
				);
			}
		}
	},
);

/** @public Published by the standalone SDK. */
export const SmartCampaignRecoverySelectionSchema = Schema.Struct({
	id: Schema.String,
	kind: Schema.String,
});

/** @public Published by the standalone SDK. */
export const SmartCampaignRecoverySchema = Schema.Struct({
	actions: mutableArray(Schema.String),
	affectedSelection: nullableWire(SmartCampaignRecoverySelectionSchema),
	kind: Schema.String,
	occurredAt: Schema.String,
	reasonCode: optionalWire(Schema.String),
	retryAfter: nullableWire(Schema.String),
	stage: Schema.String,
});

/** @public Published by the standalone SDK. */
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
			description: `Use this to continue a saved Smart Campaign in Dynamoi. SMART_CAMPAIGN returns only a link for human review. It never saves the supplied compatibility fields, launches ads, authorizes funding or charges the artist. Finish the current saved draft and confirm submission in that human flow. Set up YouTube campaigns directly in the Dynamoi dashboard.`,
			destructiveHint: true,
			idempotentHint: true,
			name: "dynamoi_launch_campaign",
			openWorldHint: true,
			readOnlyHint: false,
			schema: DynamoiLaunchCampaignInputSchema,
			profiles: { full: "advertised", directory: "excluded" },
			title: "Continue campaign setup in Dynamoi",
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
