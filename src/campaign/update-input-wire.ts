// @generated from shared public contracts. Do not edit.
import { strictStruct, mutableArray } from "../wire-collections.js";
import {
	addWireIssue,
	ClientRequestIdSchema,
	UserIntentSummarySchema,
	OptionalCampaignStatusSchema,
} from "../shared-schemas.js";
import * as Schema from "effect/Schema";
import {
	WireIsoDateTime,
	WireUuid,
	enumWire,
	formatWire,
	lengthWire,
	minWire,
	optionalWire,
	superRefineWire,
} from "../wire-schema.js";
import {
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_V7_COPY_HASH,
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_COPY_HASH,
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_V7_VERSION,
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

export const DynamoiUpdateCampaignInputSchema = superRefineWire(
	strictStruct({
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
		expectedCurrentStatus: OptionalCampaignStatusSchema,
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
				strictStruct({ mode: Schema.Literal("GLOBAL") }),
				strictStruct({
					countries: minWire(mutableArray(lengthWire(Schema.String, 2)), 1),
					mode: Schema.Literal("COUNTRIES"),
				}),
			]),
		),
		optimizeForOrganicViews: optionalWire(Schema.Boolean),
		optimizeForSubscribers: optionalWire(Schema.Boolean),
		strategy: optionalWire(YouTubeStrategySchema),
		userIntentSummary: UserIntentSummarySchema,
	}),
	(data, ctx) => {
		if (
			data.phase &&
			!["pause", "resume", "archive", "unarchive", "update_budget"].includes(
				data.action,
			)
		)
			addWireIssue(
				ctx,
				"Review phase is only supported for pause, resume, archive, unarchive and update_budget",
				"phase",
			);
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
			addWireIssue(
				ctx,
				"clientRequestId is required for this action",
				"clientRequestId",
			);
		}
		if (data.action === "update_budget" && data.budgetAmount === undefined) {
			addWireIssue(
				ctx,
				"budgetAmount is required when action is update_budget",
				"budgetAmount",
			);
		}
		if (data.action === "update_end_date" && data.endDate === undefined) {
			addWireIssue(ctx, "endDate is required", "endDate");
		}
		if (data.action === "change_strategy" && data.strategy === undefined) {
			addWireIssue(ctx, "strategy is required", "strategy");
		}
		if (
			data.action === "update_location" &&
			data.locationTargets === undefined
		) {
			addWireIssue(ctx, "locationTargets is required", "locationTargets");
		}
		if (
			data.action === "update_goals" &&
			data.optimizeForOrganicViews === data.optimizeForSubscribers
		) {
			addWireIssue(
				ctx,
				"Choose exactly one YouTube optimization goal, Organic Views or Subscribers.",
				"action",
			);
		}
		if (data.action !== "update_budget" && data.action !== "update_end_date") {
			for (const field of [
				"budgetAmount",
				"endDate",
				"expectedCurrentBudgetAmount",
				"expectedCurrentEndDate",
			] as const) {
				if (data[field] !== undefined) {
					addWireIssue(
						ctx,
						`${field} is only valid when action is update_budget`,
						field,
					);
				}
			}
		}
		if (
			data.action === "update_end_date" &&
			data.expectedCurrentBudgetAmount !== undefined
		) {
			addWireIssue(
				ctx,
				"expectedCurrentBudgetAmount is not valid for an end-date-only edit",
				"expectedCurrentBudgetAmount",
			);
		}
		for (const [field, action] of [
			["strategy", "change_strategy"],
			["locationTargets", "update_location"],
			["optimizeForOrganicViews", "update_goals"],
			["optimizeForSubscribers", "update_goals"],
		] as const) {
			if (data[field] !== undefined && data.action !== action) {
				addWireIssue(
					ctx,
					`${field} is only valid when action is ${action}`,
					field,
				);
			}
		}
		if (data.action === "update_end_date" && data.budgetAmount !== undefined) {
			addWireIssue(
				ctx,
				"budgetAmount is not valid for an end-date-only edit",
				"budgetAmount",
			);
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
					addWireIssue(
						ctx,
						`${field} is only valid when action is update_budget or resume`,
						field,
					);
				}
			}
		}
	},
);
