import * as Schema from "effect/Schema";
import {
	WireIsoDateTime,
	WireUuid,
	enumWire,
	formatWire,
	lengthWire,
	maxWire,
	minWire,
	optionalWire,
	strictWire,
	superRefineWire,
	trimWire,
} from "../wire-schema.js";
import {
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_COPY_HASH,
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_VERSION,
} from "./funding-consent.js";
import {
	IsoCalendarDateSchema,
	SMART_CAMPAIGN_SUBMISSION_CONTRACT,
	YouTubeStrategySchema,
} from "./submission.js";

const prospectiveFundingConsentCopyHash =
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_COPY_HASH;

const prospectiveFundingConsentVersion =
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_VERSION;

const totalFundingConsentFields =
	SMART_CAMPAIGN_SUBMISSION_CONTRACT.totalFundingConsentFields;

const ClientRequestIdSchema = optionalWire(formatWire(Schema.String, WireUuid));

const UserIntentSummarySchema = optionalWire(
	maxWire(trimWire(Schema.String), 500),
);

const ExpectedCampaignStatusEnum = enumWire([
	"AWAITING_SMART_LINK",
	"ACTIVE",
	"ARCHIVED",
	"CONTENT_VALIDATION",
	"DEPLOYING",
	"ENDED",
	"FAILED",
	"PAUSED",
	"READY_FOR_REVIEW",
	"SUBSCRIPTION_PAUSED",
]);

const ExpectedCampaignStatusSchema = optionalWire(ExpectedCampaignStatusEnum);

export const DynamoiUpdateCampaignInputSchema = superRefineWire(
	strictWire(
		Schema.Struct({
			acceptedConsentCopyHash: optionalWire(
				Schema.Literal(prospectiveFundingConsentCopyHash),
			),
			acceptedConsentVersion: optionalWire(
				Schema.Literal(prospectiveFundingConsentVersion),
			),
			...totalFundingConsentFields,
			action: enumWire([
				"pause",
				"resume",
				"update_budget",
				"change_strategy",
				"update_location",
				"update_end_date",
				"archive",
				"unarchive",
				"update_goals",
			]),
			authorizeAutomaticDailyFunding: optionalWire(
				Schema.Literal(true).annotate({
					description: "Accepted for older clients; ignored.",
				}),
			),
			budgetAmount: optionalWire(
				Schema.Finite.check(Schema.isFinite())
					.check(Schema.isGreaterThan(0))
					.annotate({
						description:
							"Budget in the artist's commercial currency (major units; use only exact minor units).",
					}),
			),
			campaignId: formatWire(Schema.String, WireUuid),
			clientRequestId: ClientRequestIdSchema,
			endDate: optionalWire(
				IsoCalendarDateSchema.annotate({ description: "Last day ads run" }),
			),
			expectedCurrentBudgetAmount: optionalWire(
				Schema.Finite.check(Schema.isFinite())
					.check(Schema.isGreaterThan(0))
					.annotate({
						description:
							"Current budget in the artist's commercial currency (major units).",
					}),
			),
			expectedCurrentEndDate: optionalWire(
				IsoCalendarDateSchema.annotate({ description: "Last day ads run" }),
			),
			expectedCurrentStatus: ExpectedCampaignStatusSchema,
			expectedUpdatedAt: optionalWire(WireIsoDateTime()),
			expectedFundingHash: optionalWire(
				Schema.String.check(
					Schema.isPattern(/^[a-f0-9]{64}$/u, {
						toJsonSchema: () => ({ pattern: /^[a-f0-9]{64}$/u.source }),
					}),
				),
			),
			phase: optionalWire(
				enumWire(["preview", "confirm"]).annotate({
					description:
						"Pause, resume, archive and reviewed budget changes require preview first; confirm only after the human approves that exact preview.",
				}),
			),
			locationTargets: optionalWire(
				Schema.Union([
					strictWire(Schema.Struct({ mode: Schema.Literal("GLOBAL") })),
					strictWire(
						Schema.Struct({
							countries: minWire(
								Schema.mutable(Schema.Array(lengthWire(Schema.String, 2))),
								1,
							),
							mode: Schema.Literal("COUNTRIES"),
						}),
					),
				]),
			),
			optimizeForOrganicViews: optionalWire(Schema.Boolean),
			optimizeForSubscribers: optionalWire(Schema.Boolean),
			strategy: optionalWire(YouTubeStrategySchema),
			userIntentSummary: UserIntentSummarySchema,
		}),
	),
	(data, ctx) => {
		if (
			data.phase &&
			!["pause", "resume", "archive", "unarchive", "update_budget"].includes(
				data.action,
			)
		)
			ctx.addIssue({
				code: "custom",
				message:
					"Review phase is only supported for pause, resume, archive, unarchive and update_budget",
				path: ["phase"],
			});
		if (
			[
				"pause",
				"resume",
				"change_strategy",
				"update_location",
				"update_end_date",
				"archive",
				"unarchive",
				"update_goals",
			].includes(data.action) &&
			!data.clientRequestId
		) {
			ctx.addIssue({
				code: "custom",
				message: "clientRequestId is required for this action",
				path: ["clientRequestId"],
			});
		}
		if (data.action === "update_budget" && data.budgetAmount === undefined) {
			ctx.addIssue({
				code: "custom",
				message: "budgetAmount is required when action is update_budget",
				path: ["budgetAmount"],
			});
		}
		if (data.action === "update_end_date" && data.endDate === undefined) {
			ctx.addIssue({
				code: "custom",
				message: "endDate is required",
				path: ["endDate"],
			});
		}
		if (data.action === "change_strategy" && data.strategy === undefined) {
			ctx.addIssue({
				code: "custom",
				message: "strategy is required",
				path: ["strategy"],
			});
		}
		if (
			data.action === "update_location" &&
			data.locationTargets === undefined
		) {
			ctx.addIssue({
				code: "custom",
				message: "locationTargets is required",
				path: ["locationTargets"],
			});
		}
		if (
			data.action === "update_goals" &&
			data.optimizeForOrganicViews === data.optimizeForSubscribers
		) {
			ctx.addIssue({
				code: "custom",
				message:
					"Choose exactly one YouTube optimization goal, Organic Views or Subscribers.",
				path: ["action"],
			});
		}
		if (data.action !== "update_budget" && data.action !== "update_end_date") {
			for (const field of [
				"budgetAmount",
				"endDate",
				"expectedCurrentBudgetAmount",
				"expectedCurrentEndDate",
			] as const) {
				if (data[field] !== undefined) {
					ctx.addIssue({
						code: "custom",
						message: `${field} is only valid when action is update_budget`,
						path: [field],
					});
				}
			}
		}
		if (
			data.action === "update_end_date" &&
			data.expectedCurrentBudgetAmount !== undefined
		) {
			ctx.addIssue({
				code: "custom",
				message:
					"expectedCurrentBudgetAmount is not valid for an end-date-only edit",
				path: ["expectedCurrentBudgetAmount"],
			});
		}
		for (const [field, action] of [
			["strategy", "change_strategy"],
			["locationTargets", "update_location"],
			["optimizeForOrganicViews", "update_goals"],
			["optimizeForSubscribers", "update_goals"],
		] as const) {
			if (data[field] !== undefined && data.action !== action) {
				ctx.addIssue({
					code: "custom",
					message: `${field} is only valid when action is ${action}`,
					path: [field],
				});
			}
		}
		if (data.action === "update_end_date" && data.budgetAmount !== undefined) {
			ctx.addIssue({
				code: "custom",
				message: "budgetAmount is not valid for an end-date-only edit",
				path: ["budgetAmount"],
			});
		}
		if (
			data.action !== "update_budget" &&
			data.action !== "update_end_date" &&
			data.action !== "resume"
		) {
			for (const field of [
				"acceptedConsentCopyHash",
				"acceptedConsentVersion",
				"acceptedTotalConsentCopyHash",
				"acceptedTotalConsentVersion",
				"authorizeAutomaticDailyFunding",
			] as const) {
				if (data[field] !== undefined) {
					ctx.addIssue({
						code: "custom",
						message: `${field} is only valid when action is update_budget or resume`,
						path: [field],
					});
				}
			}
		}
	},
);
