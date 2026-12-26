import { strictStruct } from "../wire-collections.js";
import {
	ClientRequestIdSchema,
	IsoCalendarDateSchema,
	UserIntentSummarySchema,
	OptionalCampaignStatusSchema,
} from "../shared-schemas.js";
import { ToolFormatSchema as SharedToolFormatSchema } from "../account/mcp.js";
import { DateRangeSchema as SharedDateRangeSchema } from "../insights/smart-link-analytics.js";
import * as Schema from "effect/Schema";
import {
	DYNAMOI_SCORE_MCP,
	McpDynamoiScoreSchema,
} from "../insights/dynamoi-score.js";
import {
	WireUuid,
	formatWire,
	optionalWire,
	enumWire,
} from "../wire-schema.js";
import { AUDIENCE_ROWS_EXPORT_CONTRACT } from "../insights/audience-export.js";
import { BILLING_READ_MCP } from "../billing/billing-read.js";
import { FUNDING_CHECKOUT_CONTRACT } from "../billing/funding-checkout.js";
import { ARTIST_ANALYTICS_CONTRACT } from "../insights/artist-analytics.js";
import { ONBOARDING_PLATFORM_STATUS_CONTRACT } from "../onboarding/reads.js";
import { CAMPAIGN_READINESS_MCP } from "../campaign/readiness-input.js";
import { SMART_AD_COPY_MCP } from "../campaign/smart-ad-copy.js";
export { DynamoiSmartCampaignAdCopyInputSchema } from "../campaign/smart-ad-copy.js";
import { PLATFORM_ACTION_CENTER_CONTRACT } from "../account/platform-action-center.js";
import { META_CAMPAIGN_GROUPS_CONTRACT } from "../campaign/meta-groups.js";
import { CAMPAIGN_MANAGEMENT_READ_CONTRACT } from "../campaign/management-read.js";
import { AGENT_SEARCH_CONTRACT } from "../agent-discovery/search.js";
import { YOUTUBE_DRAFT_SETUP_CONTRACT } from "../campaign/youtube-draft.js";
import { CAMPAIGN_COUNTRIES_CONTRACT } from "../campaign/country-catalog.js";
import { SMART_CAMPAIGN_SUBMISSION_CONTRACT } from "../campaign/submission.js";
export const DynamoiLaunchCampaignInputSchema =
	SMART_CAMPAIGN_SUBMISSION_CONTRACT.mcp.definition.schema;
import { DynamoiUpdateCampaignInputSchema } from "../campaign/update-input-wire.js";
export { DynamoiUpdateCampaignInputSchema };
import {
	CAMPAIGN_LIST_CONTRACT,
	CAMPAIGN_DETAIL_CONTRACT,
} from "../campaign/list.js";
import { CAMPAIGN_RESUME_FUNDING_CONTRACT } from "../campaign/resume-funding.js";
import {
	earningsDefinition,
	DynamoiGetEarningsInputSchema as EarningsInputSchema,
} from "../distribution/distribution-wire.js";
import {
	META_CONNECTION_CONTRACT,
	YOUTUBE_CONNECTION_CONTRACT,
} from "../account/connections.js";
import { TEAM_READ_CONTRACT, TEAM_ROLE_CONTRACT } from "../account/team.js";
import {
	REFERRALS_READ_CONTRACT,
	REFERRALS_CLAIM_CONTRACT,
} from "../account/referrals.js";
import { AUDIT_SETTINGS_CONTRACT } from "../account/audit-log.js";
import {
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_V7_COPY_HASH,
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_COPY_HASH as prospectiveFundingConsentCopyHash,
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_V7_VERSION,
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_VERSION as prospectiveFundingConsentVersion,
	TOTAL_BUDGET_FUNDING_CONSENT_V3_COPY_HASH,
	TOTAL_BUDGET_FUNDING_CONSENT_COPY_HASH as totalFundingConsentCopyHash,
	TOTAL_BUDGET_FUNDING_CONSENT_V3_VERSION,
	TOTAL_BUDGET_FUNDING_CONSENT_VERSION as totalFundingConsentVersion,
} from "../campaign/funding-consent.js";
import {
	ACCOUNT_OVERVIEW_CONTRACT,
	ARTIST_ROSTER_CONTRACT,
	ARTIST_CONTEXT_CONTRACT,
} from "../account/context.js";
import { AUDIENCE_ANALYTICS_CONTRACT } from "../insights/audience-analytics.js";
import { CAMPAIGN_DRAFTS_CONTRACT } from "../campaign/drafts.js";
import { GROWTH_AUDIT_CONTRACT } from "../insights/growth-audit.js";
import { OPENAI_TOOL_DEFINITIONS } from "./openai-tools.js";
import {
	createOutputEnvelopeSchema,
	AnyOutputEnvelopeSchema,
	TeamOutputEnvelopeSchema,
	GetCampaignOutputEnvelopeSchema,
	GetCampaignReadinessOutputEnvelopeSchema,
	GetResumeFundingOutputEnvelopeSchema,
	GetYouTubeChannelDataOutputEnvelopeSchema,
	ListAvailableCountriesOutputEnvelopeSchema,
	ManageYoutubeDraftOutputEnvelopeSchema,
	UpdateCampaignOutputEnvelopeSchema,
} from "./output-schemas.js";
import { PLAYLIST_ANALYTICS_CONTRACT } from "../insights/playlist-analytics.js";

import { YOUTUBE_CHANNEL_DATA_CONTRACT } from "../insights/youtube-channel-data.js";
export {
	DynamoiGetCurrentUserInputSchema,
	DynamoiListArtistsInputSchema,
} from "../account/mcp.js";
export const DynamoiGetArtistInputSchema =
	ARTIST_CONTEXT_CONTRACT.detailInputSchema;
export const DateRangeSchema = SharedDateRangeSchema;
export const ToolFormatSchema = SharedToolFormatSchema;
export const DynamoiSearchInputSchema =
	AGENT_SEARCH_CONTRACT.mcp.definition.schema;
export const DynamoiListCampaignsInputSchema =
	CAMPAIGN_LIST_CONTRACT.mcp.definition.schema;
export const DynamoiGetCampaignInputSchema =
	CAMPAIGN_DETAIL_CONTRACT.mcp.definition.schema;
export const DynamoiGetCampaignAnalyticsInputSchema =
	CAMPAIGN_DETAIL_CONTRACT.analyticsInputSchema;
export const DynamoiGetArtistAnalyticsInputSchema =
	ARTIST_ANALYTICS_CONTRACT.mcp.definition.schema;
export const DynamoiGetGrowthAuditInputSchema =
	GROWTH_AUDIT_CONTRACT.mcp.definition.schema;
export const DynamoiGetPlaylistAnalyticsInputSchema =
	PLAYLIST_ANALYTICS_CONTRACT.mcp.definition.schema;
export const DynamoiListCampaignDraftsInputSchema =
	CAMPAIGN_DRAFTS_CONTRACT.mcp.definition.schema;
export const DynamoiExportAudienceRowsInputSchema =
	AUDIENCE_ROWS_EXPORT_CONTRACT.mcp.definition.schema;
export const DynamoiGetAudienceAnalyticsInputSchema =
	AUDIENCE_ANALYTICS_CONTRACT.mcp.definition.schema;
export const DynamoiGetBillingInputSchema = BILLING_READ_MCP.definition.schema;
export const DynamoiManageTeamInputSchema =
	TEAM_ROLE_CONTRACT.mcp.definition.schema;
export const DynamoiGetTeamInputSchema =
	TEAM_READ_CONTRACT.mcp.definition.schema;
export const DynamoiGetAuditLogInputSchema =
	AUDIT_SETTINGS_CONTRACT.mcp.definition.schema;
export const DynamoiClaimReferralCodeInputSchema =
	REFERRALS_CLAIM_CONTRACT.mcp.definition.schema;
export const DynamoiGetReferralsInputSchema =
	REFERRALS_READ_CONTRACT.mcp.definition.schema;
export const DynamoiGetActionCenterInputSchema =
	PLATFORM_ACTION_CENTER_CONTRACT.mcp.definition.schema;
export const DynamoiGetEarningsInputSchema = EarningsInputSchema;
export const DynamoiGetPlatformStatusInputSchema =
	ONBOARDING_PLATFORM_STATUS_CONTRACT.mcp.definition.schema;
export const DynamoiStartYoutubeChannelLinkInputSchema =
	YOUTUBE_CONNECTION_CONTRACT.mcp.definition.schema;
export const DynamoiStartMetaConnectionInputSchema =
	META_CONNECTION_CONTRACT.mcp.definition.schema;
export const DynamoiListAvailableCountriesInputSchema =
	CAMPAIGN_COUNTRIES_CONTRACT.mcp.definition.schema;
export const DynamoiGetOnboardingStatusInputSchema = strictStruct({
	artistId: formatWire(Schema.String, WireUuid),
	format: optionalWire(ToolFormatSchema),
});
// Keep this standalone package's public limit in sync with web-shared's
// MAX_PROMOTED_VIDEOS_PER_CAMPAIGN (10).
export const DynamoiManageYoutubeDraftInputSchema =
	YOUTUBE_DRAFT_SETUP_CONTRACT.mcp.definition.schema;
export const DynamoiGetCampaignDeploymentStatusInputSchema = strictStruct({
	campaignId: formatWire(Schema.String, WireUuid),
	format: optionalWire(ToolFormatSchema),
});
export const DynamoiPauseCampaignInputSchema = strictStruct({
	campaignId: formatWire(Schema.String, WireUuid),
	clientRequestId: ClientRequestIdSchema,
	expectedCurrentStatus: OptionalCampaignStatusSchema,
	userIntentSummary: UserIntentSummarySchema,
});
export const DynamoiAddCampaignFundsInputSchema =
	FUNDING_CHECKOUT_CONTRACT.mcp.definition.schema;
export const DynamoiGetResumeFundingInputSchema =
	CAMPAIGN_RESUME_FUNDING_CONTRACT.mcp.definition.schema;
const FundingConsentVersionSchema = enumWire([
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_V7_VERSION,
	prospectiveFundingConsentVersion,
	TOTAL_BUDGET_FUNDING_CONSENT_V3_VERSION,
	totalFundingConsentVersion,
]);
const FundingConsentCopyHashSchema = enumWire([
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_V7_COPY_HASH,
	prospectiveFundingConsentCopyHash,
	TOTAL_BUDGET_FUNDING_CONSENT_V3_COPY_HASH,
	totalFundingConsentCopyHash,
]);
export const DynamoiResumeCampaignInputSchema = strictStruct({
	acceptedConsentCopyHash: optionalWire(FundingConsentCopyHashSchema),
	acceptedConsentVersion: optionalWire(FundingConsentVersionSchema),
	authorizeAutomaticDailyFunding: optionalWire(Schema.Literal(true)),
	campaignId: formatWire(Schema.String, WireUuid),
	clientRequestId: ClientRequestIdSchema,
	expectedCurrentStatus: OptionalCampaignStatusSchema,
	userIntentSummary: UserIntentSummarySchema,
});
export const DynamoiUpdateBudgetInputSchema = strictStruct({
	acceptedConsentCopyHash: optionalWire(FundingConsentCopyHashSchema),
	acceptedConsentVersion: optionalWire(FundingConsentVersionSchema),
	authorizeAutomaticDailyFunding: optionalWire(
		Schema.Literal(true).annotate({
			description: "Accepted for older clients; ignored.",
		}),
	),
	budgetAmount: Schema.Finite.check(Schema.isFinite())
		.check(Schema.isGreaterThan(0))
		.annotate({
			description:
				"Budget in the artist's commercial currency (major units; use only exact minor units).",
		}),
	phase: optionalWire(enumWire(["preview", "confirm"])),
	expectedFundingHash: optionalWire(
		Schema.String.check(
			Schema.isPattern(/^[a-f0-9]{64}$/u, {
				toJsonSchema: () => ({ pattern: /^[a-f0-9]{64}$/u.source }),
			}),
		),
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
	userIntentSummary: UserIntentSummarySchema,
});
export { DynamoiListMediaAssetsInputSchema } from "../campaign/media-moderation.js";
export const DynamoiGetCampaignReadinessInputSchema =
	CAMPAIGN_READINESS_MCP.definition.schema;
export const PHASE_1_TOOL_DEFINITIONS = [
	{
		...META_CAMPAIGN_GROUPS_CONTRACT.mcp.definition,
		outputSchema: createOutputEnvelopeSchema(
			META_CAMPAIGN_GROUPS_CONTRACT.mobile.responseSchema,
		),
	},
	{
		...CAMPAIGN_MANAGEMENT_READ_CONTRACT.mcp.definition,
		outputSchema: createOutputEnvelopeSchema(
			CAMPAIGN_MANAGEMENT_READ_CONTRACT.mobile.responseSchema,
		),
	},
	{
		...ACCOUNT_OVERVIEW_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	{
		...ARTIST_ROSTER_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	{
		...AGENT_SEARCH_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	...OPENAI_TOOL_DEFINITIONS,
	{
		...CAMPAIGN_LIST_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	{
		...CAMPAIGN_DETAIL_CONTRACT.mcp.definition,
		outputSchema: GetCampaignOutputEnvelopeSchema,
	},
	{
		...ARTIST_ANALYTICS_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	{
		...DYNAMOI_SCORE_MCP.definition,
		outputSchema: createOutputEnvelopeSchema(McpDynamoiScoreSchema),
	},
	{
		...GROWTH_AUDIT_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	{
		...PLAYLIST_ANALYTICS_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	{
		...CAMPAIGN_DRAFTS_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	{
		...AUDIENCE_ROWS_EXPORT_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	{
		...AUDIENCE_ANALYTICS_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	{
		...YOUTUBE_CHANNEL_DATA_CONTRACT.mcp.definition,
		outputSchema: GetYouTubeChannelDataOutputEnvelopeSchema,
	},
	{ ...BILLING_READ_MCP.definition, outputSchema: AnyOutputEnvelopeSchema },
	{
		...PLATFORM_ACTION_CENTER_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	{ ...earningsDefinition, outputSchema: AnyOutputEnvelopeSchema },
	{
		...TEAM_READ_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	{
		...TEAM_ROLE_CONTRACT.mcp.definition,
		outputSchema: TeamOutputEnvelopeSchema,
	},
	{
		...AUDIT_SETTINGS_CONTRACT.mcp.definition,
		outputSchema: Schema.Union([
			AnyOutputEnvelopeSchema,
			AUDIT_SETTINGS_CONTRACT.mcp.accountResponseSchema,
		]),
	},
	{
		...REFERRALS_CLAIM_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	{
		...REFERRALS_READ_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	{
		...CAMPAIGN_RESUME_FUNDING_CONTRACT.mcp.definition,
		outputSchema: GetResumeFundingOutputEnvelopeSchema,
	},
	{
		...ONBOARDING_PLATFORM_STATUS_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	{
		...CAMPAIGN_COUNTRIES_CONTRACT.mcp.definition,
		outputSchema: ListAvailableCountriesOutputEnvelopeSchema,
	},
	{
		...CAMPAIGN_READINESS_MCP.definition,
		outputSchema: GetCampaignReadinessOutputEnvelopeSchema,
	},
] as const;
export const PHASE_ONBOARDING_TOOL_DEFINITIONS = [
	{
		...YOUTUBE_CONNECTION_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	{
		...META_CONNECTION_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
] as const;
export const PHASE_2_TOOL_DEFINITIONS = [
	{ ...SMART_AD_COPY_MCP.definition, outputSchema: AnyOutputEnvelopeSchema },
	{
		...FUNDING_CHECKOUT_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	{
		...YOUTUBE_DRAFT_SETUP_CONTRACT.mcp.definition,
		outputSchema: ManageYoutubeDraftOutputEnvelopeSchema,
	},
	{
		description: `Use only when the user explicitly requests a campaign change. Resume isn't available for fixed-flight YouTube campaigns. Archived campaigns stay read-only for reporting and cannot be reopened or unarchived. Duplicate the campaign to relaunch it. For pause, resume and archive, first request phase=preview with one clientRequestId. Show that exact preview to the human; only after approval send phase=confirm with its expectedUpdatedAt, expectedCurrentStatus and (for resume) expectedFundingHash and the same request ID. Omitting phase never executes these status actions. Actions: pause, resume, update_budget, update_end_date (DAILY or TOTAL budget), update_location (GLOBAL or catalog-valid countries), change_strategy (eligible YouTube campaigns), update_goals (YouTube optimization toggles), archive (never deletes). Inspect the campaign first and supply expectedCurrentStatus where possible. When retrying the same action, reuse the same clientRequestId.`,
		destructiveHint: true,
		idempotentHint: true,
		name: "dynamoi_update_campaign",
		openWorldHint: true,
		outputSchema: UpdateCampaignOutputEnvelopeSchema,
		readOnlyHint: false,
		schema: DynamoiUpdateCampaignInputSchema,
		title: "Review or change a live campaign",
	},
] as const;
