import { strictStruct, mutableArray } from "../wire-collections.js";
import { addWireIssue } from "../shared-schemas.js";
import { NonNegativeInteger, PositiveInteger } from "../integer-wire.js";
import { WIRE_CATALOG_CURRENCIES } from "../campaign/list.js";
import { ResumeFundingDataSchema } from "../campaign/resume-funding.js";
import * as Schema from "effect/Schema";
import {
	WireIsoDate,
	WireIsoDateTime,
	type WireRefinementContext,
	WireUuid,
	extendWire,
	formatWire,
	lengthWire,
	maxWire,
	minWire,
	optionalWire,
	passthroughWire,
	strictWire,
	superRefineWire,
	trimWire,
	enumWire,
	nullableWire,
	recordWire,
} from "../wire-schema.js";
import {
	DailyBudgetReviewOutputSchema,
	TotalBudgetRaiseOutputSchema,
	CampaignFundingPreviewOutputSchema,
} from "./campaign-output-schemas.js";
import { BulkSmartLinkMcpResponseSchema } from "../smart-link/intake-native.js";
import { SMART_CAMPAIGN_SUBMISSION_CONTRACT } from "../campaign/submission.js";
import { SUPPORT_REQUEST_CONTRACT } from "../support/request.js";
import type { GetCampaignReadinessData } from "../types.js";

import { YouTubeChannelDataSchema } from "./youtube-channel-data-schema.js";

/** @public Shared with the standalone SDK projection. */
export const SmartCampaignRecoverySelectionSchema =
	SMART_CAMPAIGN_SUBMISSION_CONTRACT.recoverySelectionSchema;
/** @public Shared with the standalone SDK projection. */
export const SmartCampaignRecoverySchema =
	SMART_CAMPAIGN_SUBMISSION_CONTRACT.recoverySchema;
export const SmartCampaignLaunchProjectionSchema =
	SMART_CAMPAIGN_SUBMISSION_CONTRACT.launchProjectionSchema;
export type SmartCampaignLaunchProjection =
	(typeof SmartCampaignLaunchProjectionSchema)["Type"];
const ResultErrorCodeSchema = enumWire([
	"ACCOUNT_READ_ONLY",
	"INVALID_SPOTIFY_SOURCE",
	"CAPABILITY_REQUIRED",
	"INSUFFICIENT_SCOPE",
	"TENANT_ACCESS_DENIED",
	"STATE_CONFLICT",
	"QUOTE_CHANGED",
	"RATE_LIMITED",
	"OUTPUT_INVALID",
	"UNKNOWN_EFFECT",
]);
const ResultNextActionSchema = strictStruct({
	field: optionalWire(maxWire(minWire(trimWire(Schema.String), 1), 120)),
	kind: enumWire(["provide_input", "read_status", "reconnect", "handoff"]),
	reason: optionalWire(maxWire(minWire(trimWire(Schema.String), 1), 240)),
});
/** Optional, additive recovery metadata for error envelopes. @public Shared with the standalone SDK projection. */
export const ResultErrorRecoverySchema = strictStruct({
	code: optionalWire(ResultErrorCodeSchema),
	draftId: optionalWire(formatWire(Schema.String, WireUuid)),
	failureStage: optionalWire(maxWire(minWire(trimWire(Schema.String), 1), 120)),
	field: optionalWire(maxWire(minWire(trimWire(Schema.String), 1), 120)),
	nextAction: optionalWire(ResultNextActionSchema),
	prerequisite: optionalWire(maxWire(minWire(trimWire(Schema.String), 1), 240)),
	retryAfterSeconds: optionalWire(
		maxWire(minWire(Schema.Finite.check(Schema.isInt()), 0), 86400),
	),
	retryable: optionalWire(Schema.Boolean),
	screeningResult: optionalWire(
		maxWire(minWire(trimWire(Schema.String), 1), 120),
	),
});
/**
 * Retryable recovery is reserved for a bounded rate-limit wait. Producers are
 * responsible for confirming that retrying their operation is safe to repeat.
 @public Shared with the standalone SDK projection. */
export function addRecoverySafetyIssues(
	value: (typeof ResultErrorRecoverySchema)["Type"],
	context: WireRefinementContext,
) {
	if (value.retryAfterSeconds !== undefined && value.retryable !== true) {
		addWireIssue(
			context,
			"Retry timing requires retryable=true.",
			"retryAfterSeconds",
		);
	}
	if (value.retryable !== true) {
		return;
	}
	if (value.code !== "RATE_LIMITED") {
		addWireIssue(
			context,
			"Only RATE_LIMITED results may be retryable.",
			"retryable",
		);
	}
	if (value.retryAfterSeconds === undefined || value.retryAfterSeconds <= 0) {
		addWireIssue(
			context,
			"Retryable results require a positive retryAfterSeconds value.",
			"retryAfterSeconds",
		);
	}
}
const RESULT_ERROR_RECOVERY_FIELDS = [
	"recovery",
	"validationCode",
	"validationStage",
	"draftId",
	"failureStage",
	"screeningResult",
	"code",
	"field",
	"nextAction",
	"prerequisite",
	"retryable",
	"retryAfterSeconds",
] as const;
const MoneyDisplayOutputSchema = superRefineWire(
	strictStruct({
		amount: Schema.Finite,
		// Major-unit USD amount, present only when currency is "USD"; kept for
		// backward compatibility — new consumers should use amount + currency.
		amountUsd: optionalWire(Schema.Finite),
		currency: Schema.String,
		formatted: Schema.String,
	}),
	(value, context) => {
		const hasUsdAmount = value.amountUsd !== undefined;
		if (
			value.currency.toUpperCase() === WIRE_CATALOG_CURRENCIES[0]
				? !hasUsdAmount
				: hasUsdAmount
		) {
			addWireIssue(
				context,
				"amountUsd is required for USD and forbidden otherwise.",
				"amountUsd",
			);
		}
		if (hasUsdAmount && value.amountUsd !== value.amount) {
			addWireIssue(
				context,
				"amountUsd must equal amount for USD.",
				"amountUsd",
			);
		}
	},
);
/** @public Shared with the standalone SDK projection. */
export function createOutputEnvelopeSchema(
	dataSchema: Schema.Codec<unknown, unknown>,
	options?: {
		allowPartial?: boolean;
		launch?: boolean;
		team?: boolean;
	},
) {
	const statuses = options?.allowPartial
		? (["success", "partial_success", "error"] as const)
		: (["success", "error"] as const);
	const firstFields = { data: optionalWire(dataSchema) };
	const teamFields = {
		reason: optionalWire(enumWire(["member_changed", "invitation_changed"])),
	};
	const commonFields = {
		kind: optionalWire(
			enumWire(["validation", "business", "platform", "unknown"]),
		),
		message: optionalWire(Schema.String),
		...ResultErrorRecoverySchema.fields,
	};
	const lastFields = { status: enumWire(statuses) };
	const envelope = options?.team
		? options.launch
			? Schema.Struct({
					...firstFields,
					...teamFields,
					...commonFields,
					...SmartCampaignLaunchProjectionSchema.fields,
					...lastFields,
				})
			: Schema.Struct({
					...firstFields,
					...teamFields,
					...commonFields,
					...lastFields,
				})
		: options?.launch
			? Schema.Struct({
					...firstFields,
					...commonFields,
					...SmartCampaignLaunchProjectionSchema.fields,
					...lastFields,
				})
			: Schema.Struct({ ...firstFields, ...commonFields, ...lastFields });
	return superRefineWire(strictWire(envelope), (value, context) => {
		if (value.status !== "success" && !value.message?.trim()) {
			addWireIssue(
				context,
				"Errors and partial tool results require a message.",
				"message",
			);
		}
		if (value.status !== "error" && value.data === undefined) {
			addWireIssue(context, "Successful tool results require data.", "data");
		}
		const valueRecord = value as Record<string, unknown>;
		if (value.status !== "error") {
			for (const field of RESULT_ERROR_RECOVERY_FIELDS) {
				if (valueRecord[field] !== undefined) {
					addWireIssue(
						context,
						"Recovery metadata is only valid on error results.",
						field,
					);
				}
			}
			return;
		}
		addRecoverySafetyIssues(value, context);
	});
}
const AnyToolDataOutputSchema = superRefineWire(
	passthroughWire(Schema.Struct({})),
	(data, context) => {
		if (!Object.values(data).some((field) => field !== undefined))
			addWireIssue(context, "Tool data requires a result field.", "data");
	},
);
export const MediaAssetModerationOutputSchema = strictStruct({
	assetId: Schema.String,
	attemptCount: NonNegativeInteger,
	errorCode: nullableWire(Schema.String),
	errorMessage: nullableWire(Schema.String),
	fileType: nullableWire(Schema.String),
	provider: nullableWire(
		enumWire([
			"GOOGLE_VISION_SAFESEARCH",
			"GOOGLE_VIDEO_INTELLIGENCE_EXPLICIT",
			"MANUAL_ADMIN",
			"SPECIALIST_HASH_PROVIDER",
		]),
	),
	reasonCodes: mutableArray(Schema.String),
	riskLevel: nullableWire(
		enumWire(["NONE", "LOW", "MEDIUM", "HIGH", "SEVERE"]),
	),
	scannedAt: nullableWire(Schema.String),
	status: enumWire([
		"NOT_REQUIRED",
		"PENDING",
		"SCANNING",
		"APPROVED",
		"NEEDS_REVIEW",
		"BLOCKED",
		"SCAN_FAILED",
		"PROVIDER_UNAVAILABLE",
	]),
	summary: nullableWire(recordWire(Schema.String, Schema.Unknown)),
	verdict: nullableWire(enumWire(["APPROVED", "NEEDS_REVIEW", "BLOCKED"])),
});
const MediaAssetSummaryOutputSchema = strictStruct({
	aspectRatio: optionalWire(Schema.String),
	createdAt: Schema.String,
	fileName: optionalWire(Schema.String),
	fileType: Schema.String,
	height: optionalWire(Schema.Finite),
	id: Schema.String,
	moderation: optionalWire(MediaAssetModerationOutputSchema),
	thumbnailUrl: optionalWire(Schema.String),
	url: optionalWire(Schema.String),
	urlExpiresAt: optionalWire(Schema.String),
	width: optionalWire(Schema.Finite),
});
const ListMediaAssetsDataOutputSchema = strictStruct({
	assets: mutableArray(MediaAssetSummaryOutputSchema),
	nextCursor: optionalWire(Schema.String),
});
const ListMediaAssetsSummaryOutputSchema = strictStruct({
	nextCursor: optionalWire(Schema.String),
	summary: Schema.String,
	totalCount: Schema.Finite,
});
const SmartLinkStatusSchemas = {
	claimStatus: enumWire([
		"auto_approved",
		"pending_ops_review",
		"verification_deferred",
		"approved_by_ops",
		"rejected",
	]),
	publishState: enumWire(["published", "unpublished"]),
	renderState: enumWire(["queued", "rendering", "rendered", "failed"]),
	takedownStatus: enumWire(["none", "active", "resolved"]),
	theme: enumWire(["classic", "brutalist", "aurora", "cinematic"]),
};
const SmartLinkSummaryOutputSchema = strictStruct({
	artistHubUrl: Schema.String,
	artistId: Schema.String,
	artistName: Schema.String,
	claimStatus: SmartLinkStatusSchemas.claimStatus,
	createdAt: Schema.String,
	id: Schema.String,
	isPublic: Schema.Boolean,
	localizedPublicUrls: optionalWire(mutableArray(Schema.String)),
	publicUrl: Schema.String,
	publishState: SmartLinkStatusSchemas.publishState,
	releaseSlug: Schema.String,
	releaseTitle: Schema.String,
	releaseType: Schema.String,
	renderState: SmartLinkStatusSchemas.renderState,
	spotifyUrl: nullableWire(Schema.String),
	takedownStatus: SmartLinkStatusSchemas.takedownStatus,
	theme: SmartLinkStatusSchemas.theme,
	updatedAt: Schema.String,
});
const SmartLinkDetailsOutputSchema = strictWire(
	extendWire(SmartLinkSummaryOutputSchema, {
		actionRequired: optionalWire(mutableArray(Schema.String)),
		customDescription: nullableWire(Schema.String),
		nextActions: mutableArray(Schema.String),
		originalSpotifyUrl: nullableWire(Schema.String),
		summary: Schema.String,
		warnings: optionalWire(mutableArray(Schema.String)),
	}),
);
const ListSmartLinksDataOutputSchema = strictStruct({
	nextCursor: optionalWire(Schema.String),
	smartLinks: mutableArray(SmartLinkSummaryOutputSchema),
});
const ListSmartLinksSummaryOutputSchema = strictStruct({
	nextCursor: optionalWire(Schema.String),
	summary: Schema.String,
	totalCount: Schema.Finite,
});
const AvailableCountryOutputSchema = strictStruct({
	code: Schema.String,
	dominantLanguage: optionalWire(Schema.String),
	googleAdsId: Schema.Finite,
	name: Schema.String,
});
const ListAvailableCountriesDataOutputSchema = strictStruct({
	campaignType: enumWire(["SMART_CAMPAIGN", "YOUTUBE"]),
	countries: mutableArray(AvailableCountryOutputSchema),
	nextCursor: optionalWire(Schema.String),
	notes: mutableArray(Schema.String),
	source: enumWire(["SMART_CAMPAIGN_COUNTRIES", "GOOGLE_ADS_COUNTRIES"]),
	totalCount: Schema.Finite,
});
const SummaryCountOutputSchema = strictStruct({
	nextCursor: optionalWire(Schema.String),
	summary: Schema.String,
	totalCount: Schema.Finite,
});
const SummaryWarningsActionsOutputSchema = strictStruct({
	actionRequired: optionalWire(mutableArray(Schema.String)),
	summary: Schema.String,
	warnings: optionalWire(mutableArray(Schema.String)),
});
const NormalizedTargetingOutputSchema = Schema.Union([
	strictStruct({ mode: Schema.Literal("GLOBAL") }),
	strictStruct({
		countries: mutableArray(
			strictStruct({ code: Schema.String, name: Schema.String }),
		),
		mode: Schema.Literal("COUNTRIES"),
	}),
]);
const CampaignProposalBlockerOutputSchema = Schema.Struct({
	code: enumWire([
		"budget_policy",
		"currency_unavailable",
		"daily_spending_limit",
		"funding_unavailable",
		"invalid_end_date",
		"onboarding",
		"unsupported_content_type",
	]),
	field: optionalWire(Schema.String),
	message: Schema.String,
});
export const ProposalReadinessOutputSchema = Schema.Struct({
	blockers: mutableArray(CampaignProposalBlockerOutputSchema),
	isSubmissionReady: Schema.Boolean,
	submissionBlockers: mutableArray(CampaignProposalBlockerOutputSchema),
});
type CampaignReadinessOutputWithFundingPreview = GetCampaignReadinessData & {
	fundingPreview?: (typeof CampaignFundingPreviewOutputSchema)["Type"] | null;
};
const GetCampaignReadinessDataOutputSchema: Schema.Codec<CampaignReadinessOutputWithFundingPreview> =
	strictStruct({
		artistId: Schema.String,
		artistName: Schema.String,
		blockingCodes: mutableArray(
			CampaignProposalBlockerOutputSchema.fields.code,
		),
		blockingIssues: mutableArray(Schema.String),
		budgetConstraints: nullableWire(
			strictStruct({
				budgetType: nullableWire(enumWire(["DAILY", "TOTAL"])),
				currency: lengthWire(Schema.String, 3),
				currencyExponent: maxWire(
					minWire(Schema.Finite.check(Schema.isInt()), 0),
					3,
				),
				effectiveDailyBudgetMinor: nullableWire(NonNegativeInteger),
				maximumBudgetMinor: nullableWire(NonNegativeInteger),
				maximumDailyBudgetMinor: NonNegativeInteger,
				maximumTotalBudgetMinor: NonNegativeInteger,
				minimumBudgetMinor: nullableWire(NonNegativeInteger),
				minimumCampaignDays: PositiveInteger,
				minimumDailyBudgetMinor: NonNegativeInteger,
				minimumEndDate: WireIsoDate,
				minimumTotalBudgetMinor: NonNegativeInteger,
			}),
		),
		campaignType: enumWire(["SMART_CAMPAIGN", "YOUTUBE"]),
		fundingPreview: optionalWire(
			nullableWire(CampaignFundingPreviewOutputSchema),
		),
		isReady: Schema.Boolean,
		missingInputs: mutableArray(Schema.String),
		normalizedTargeting: NormalizedTargetingOutputSchema,
		proposalReadiness: optionalWire(
			nullableWire(ProposalReadinessOutputSchema),
		),
		recommendedNextAction: Schema.String,
		warnings: mutableArray(Schema.String),
		youtubeEntries: optionalWire(
			mutableArray(
				strictStruct({
					playlistId: optionalWire(nullableWire(Schema.String)),
					videoId: Schema.String,
				}),
			),
		),
	});
const CreateSmartLinkFromSpotifyDataOutputSchema = strictWire(
	extendWire(SmartLinkDetailsOutputSchema, {
		outcome: enumWire(["created", "existing"]),
		workflowWarning: nullableWire(Schema.String),
	}),
);
const CreateSmartLinksFromSpotifyArtistDataOutputSchema =
	BulkSmartLinkMcpResponseSchema;
const LaunchCampaignDataOutputSchema = strictStruct({
	budget: MoneyDisplayOutputSchema,
	budgetType: enumWire(["DAILY", "TOTAL"]),
	campaignType: enumWire(["SMART_CAMPAIGN", "YOUTUBE"]),
	contentTitle: Schema.String,
	deliveryState: enumWire(["ACTIVE", "PENDING_REVIEW", "CONTENT_VALIDATION"]),
	id: Schema.String,
	isLive: Schema.Boolean,
	nextSteps: mutableArray(Schema.String),
	outcome: optionalWire(enumWire(["created", "replayed"])),
	platforms: mutableArray(Schema.String),
	status: Schema.String,
	summary: Schema.String,
	warnings: optionalWire(mutableArray(Schema.String)),
	youtubeEntries: optionalWire(
		mutableArray(
			strictStruct({
				playlistId: Schema.String,
				selectionIndex: Schema.Finite,
				videoId: Schema.String,
			}),
		),
	),
});
/** @public Shared with the standalone SDK projection. */
export const TeamOutputEnvelopeSchema = createOutputEnvelopeSchema(
	AnyToolDataOutputSchema,
	{ allowPartial: true, team: true },
);
export const AnyOutputEnvelopeSchema = createOutputEnvelopeSchema(
	AnyToolDataOutputSchema,
	{ allowPartial: true },
);
const CampaignEndDateOutputSchema = Schema.String.annotate({
	description: "Last day ads run",
});
/** @public Shared with the standalone SDK projection. */
export const GetCampaignOutputEnvelopeSchema = createOutputEnvelopeSchema(
	passthroughWire(
		Schema.Struct({
			analytics: optionalWire(
				passthroughWire(
					Schema.Struct({
						countsAvailability: optionalWire(
							enumWire(["available", "incomplete", "sample", "not_linked"]),
						),
					}),
				),
			),
			endDate: optionalWire(CampaignEndDateOutputSchema),
			summary: Schema.String,
		}),
	),
	{ allowPartial: true },
);
export const CampaignBudgetPreviewDataSchema = strictStruct({
	phase: Schema.Literal("preview"),
	preview: strictStruct({
		action: Schema.Literal("update_budget"),
		campaignId: Schema.String,
		artistId: Schema.String,
		contentTitle: Schema.String,
		budgetType: enumWire(["DAILY", "TOTAL"]),
		previousBudget: MoneyDisplayOutputSchema,
		newBudget: MoneyDisplayOutputSchema,
		endDate: nullableWire(CampaignEndDateOutputSchema),
		expected: strictStruct({
			expectedFundingHash: optionalWire(
				Schema.String.check(
					Schema.isPattern(/^[a-f0-9]{64}$/u, {
						toJsonSchema: () => ({ pattern: /^[a-f0-9]{64}$/u.source }),
					}),
				),
			),
		}),
		review: Schema.Union([
			DailyBudgetReviewOutputSchema,
			TotalBudgetRaiseOutputSchema,
		]),
	}),
});
/** @public Shared with the standalone SDK projection. */
const UpdateCampaignDataSchema = Schema.Union([
	CampaignBudgetPreviewDataSchema,
	strictStruct({
		phase: Schema.Literal("preview"),
		preview: strictStruct({
			action: enumWire(["pause", "resume", "archive", "unarchive"]),
			campaignId: Schema.String,
			artistId: Schema.String,
			contentTitle: Schema.String,
			currentStatus: Schema.String,
			expected: strictStruct({
				expectedUpdatedAt: WireIsoDateTime(),
				expectedCurrentStatus: Schema.String,
				expectedFundingHash: optionalWire(
					Schema.String.check(
						Schema.isPattern(/^[a-f0-9]{64}$/u, {
							toJsonSchema: () => ({
								pattern: /^[a-f0-9]{64}$/u.source,
							}),
						}),
					),
				),
			}),
			funding: nullableWire(Schema.suspend(() => ResumeFundingDataSchema)),
		}),
	}),
	strictStruct({
		actionRequired: optionalWire(mutableArray(Schema.String)),
		contentTitle: Schema.String,
		id: Schema.String,
		newStatus: enumWire(["PAUSED", "ACTIVE"]),
		platformResults: mutableArray(
			strictStruct({
				message: optionalWire(Schema.String),
				platform: enumWire(["META", "GOOGLE"]),
				success: Schema.Boolean,
			}),
		),
		warnings: optionalWire(mutableArray(Schema.String)),
	}),
	strictStruct({
		actionRequired: optionalWire(mutableArray(Schema.String)),
		budgetType: enumWire(["DAILY", "TOTAL"]),
		contentTitle: Schema.String,
		endDate: optionalWire(CampaignEndDateOutputSchema),
		id: Schema.String,
		newBudget: MoneyDisplayOutputSchema,
		previousBudget: MoneyDisplayOutputSchema,
		warnings: optionalWire(mutableArray(Schema.String)),
	}),
	strictStruct({
		contentTitle: Schema.String,
		didChange: Schema.Boolean,
		endDate: nullableWire(CampaignEndDateOutputSchema),
		id: Schema.String,
		previousEndDate: nullableWire(CampaignEndDateOutputSchema),
	}),
	strictStruct({
		campaignId: Schema.String,
		locationTargets: mutableArray(
			strictStruct({ code: Schema.String, name: Schema.String }),
		),
		mode: enumWire(["GLOBAL", "COUNTRIES"]),
	}),
	strictStruct({
		campaignId: Schema.String,
		contentTitle: Schema.String,
		id: Schema.String,
		inventoryConfig: Schema.String,
		strategy: Schema.String,
	}),
	strictStruct({
		contentTitle: Schema.String,
		id: Schema.String,
		newStatus: Schema.Literal("ARCHIVED"),
		warnings: mutableArray(Schema.String),
	}),
	strictStruct({
		campaignId: Schema.String,
		optimizeForOrganicViews: Schema.Boolean,
		optimizeForSubscribers: Schema.Boolean,
	}),
]);
export const UpdateCampaignOutputEnvelopeSchema = createOutputEnvelopeSchema(
	UpdateCampaignDataSchema,
	{ allowPartial: true },
);
/** Only retained campaign receipts predate the required partial message. */
export const RetainedCampaignOutputEnvelopeSchema = Schema.Union([
	UpdateCampaignOutputEnvelopeSchema,
	strictStruct({
		status: Schema.Literal("partial_success"),
		data: UpdateCampaignDataSchema,
	}),
]);
/** @public Shared with the standalone SDK projection. */
export const ListMediaAssetsOutputEnvelopeSchema = createOutputEnvelopeSchema(
	Schema.Union([
		ListMediaAssetsDataOutputSchema,
		ListMediaAssetsSummaryOutputSchema,
	]),
);
/** @public Shared with the standalone SDK projection. */
export const LaunchCampaignOutputEnvelopeSchema = createOutputEnvelopeSchema(
	LaunchCampaignDataOutputSchema,
	{ launch: true },
);
/** @public Shared with the standalone SDK projection. */
export const ManageYoutubeDraftOutputEnvelopeSchema = strictWire(
	createOutputEnvelopeSchema(
		Schema.Union([
			strictStruct({
				artistId: formatWire(Schema.String, WireUuid),
				draft: nullableWire(
					passthroughWire(
						Schema.Struct({
							campaignId: formatWire(Schema.String, WireUuid),
							completedSteps: mutableArray(Schema.String),
							content: passthroughWire(
								Schema.Struct({
									screening: nullableWire(
										passthroughWire(Schema.Struct({ status: Schema.String })),
									),
								}),
							),
						}),
					),
				),
				failureStage: nullableWire(Schema.String),
				updatedAt: nullableWire(formatWire(Schema.String, WireIsoDateTime())),
			}),
			strictStruct({
				artistId: formatWire(Schema.String, WireUuid),
				campaignId: formatWire(Schema.String, WireUuid),
				discarded: Schema.Literal(true),
			}),
		]),
	).mapFields(
		(fields) => ({
			...fields,
			...{ stepResult: optionalWire(passthroughWire(Schema.Struct({}))) },
		}),
		{ unsafePreserveChecks: true },
	),
);
/** @public Shared with the standalone SDK projection. */
export const ListAvailableCountriesOutputEnvelopeSchema =
	createOutputEnvelopeSchema(
		Schema.Union([
			ListAvailableCountriesDataOutputSchema,
			SummaryCountOutputSchema,
		]),
	);
/** @public Shared with the standalone SDK projection. */
export const GetCampaignReadinessOutputEnvelopeSchema =
	createOutputEnvelopeSchema(
		Schema.Union([
			GetCampaignReadinessDataOutputSchema,
			SummaryWarningsActionsOutputSchema,
		]),
	);
/** @public Shared with the standalone SDK projection. */
export const GetYouTubeChannelDataOutputEnvelopeSchema =
	createOutputEnvelopeSchema(YouTubeChannelDataSchema);
/** @public Shared with the standalone SDK projection. */
export const CreateSmartLinkFromSpotifyOutputEnvelopeSchema =
	createOutputEnvelopeSchema(CreateSmartLinkFromSpotifyDataOutputSchema);
/** @public Shared with the standalone SDK projection. */
export const CreateSmartLinksFromSpotifyArtistOutputEnvelopeSchema =
	createOutputEnvelopeSchema(CreateSmartLinksFromSpotifyArtistDataOutputSchema);
export const ContactSupportDataSchema =
	SUPPORT_REQUEST_CONTRACT.mobile.responseSchema;
export type ContactSupportData = (typeof ContactSupportDataSchema)["Type"];
/** @public Shared with the standalone SDK projection. */
export const ContactSupportOutputEnvelopeSchema = createOutputEnvelopeSchema(
	ContactSupportDataSchema,
);
export const SendFeedbackDataSchema = strictStruct({
	message: Schema.Literal("Thanks — recorded."),
	status: Schema.Literal("recorded"),
});
export type SendFeedbackData = (typeof SendFeedbackDataSchema)["Type"];
/** @public Shared with the standalone SDK projection. */
export const SendFeedbackOutputEnvelopeSchema = createOutputEnvelopeSchema(
	SendFeedbackDataSchema,
);
/** @public Shared with the standalone SDK projection. */
export const ListSmartLinksOutputEnvelopeSchema = createOutputEnvelopeSchema(
	Schema.Union([
		ListSmartLinksDataOutputSchema,
		ListSmartLinksSummaryOutputSchema,
	]),
);
export { ResumeFundingDataSchema };
export type GetResumeFundingData = (typeof ResumeFundingDataSchema)["Type"];
/** @public Shared with the standalone SDK projection. */
export const GetResumeFundingOutputEnvelopeSchema = createOutputEnvelopeSchema(
	Schema.Union([
		ResumeFundingDataSchema,
		Schema.Struct({ summary: Schema.String }),
	]),
);
