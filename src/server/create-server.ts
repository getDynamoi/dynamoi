import * as Record from "effect/Record";
import * as Struct from "effect/Struct";
import {
	type CacheHint,
	type CallToolResult,
	McpServer,
	type ServerContext,
	type ServerOptions,
	type Tool,
} from "@modelcontextprotocol/server";
import * as Cause from "effect/Cause";
import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import * as Layer from "effect/Layer";
import * as Schema from "effect/Schema";
import {
	DYNAMOI_BETTER_AUTH_MCP_SCOPES,
	DYNAMOI_MCP_TOOL_SCOPES,
	getDynamoiToolScopes,
} from "../auth/protected-resource.js";
import {
	ACCOUNT_SETTINGS_TOOL_DEFINITIONS,
	ARTIST_ANALYTICS_CONTRACT,
	ARTIST_INTAKE_TOOL_DEFINITION,
	BILLING_READ_MCP,
	CAMPAIGN_MANAGEMENT_READ_CONTRACT,
	type ContactSupportData,
	createOutputEnvelopeSchema,
	DELETE_ACCOUNT_TOOL_DEFINITIONS,
	DISTRIBUTION_TOOL_DEFINITIONS,
	DRAFT_MEDIA_READ_TOOL_DEFINITION,
	DYNAMOI_ABOUT_DIRECTORY_MARKDOWN,
	DYNAMOI_ABOUT_MARKDOWN,
	DYNAMOI_ABOUT_RESOURCE,
	DYNAMOI_ABOUT_TOOL_DEFINITION,
	DescriptiveEntitySchema,
	DynamoiAccountOverviewDescriptiveDataSchema,
	DynamoiArtistListDescriptiveDataSchema,
	type DynamoiShopCheckoutData,
	type DynamoiShopOrdersData,
	type DynamoiShopQuoteData,
	enumWire,
	extendWire,
	FULL_SMART_LINK_STUDIO_TOOL_DEFINITIONS,
	type GetResumeFundingData,
	type GetYouTubeChannelDataData,
	getDynamoiAbout,
	MEDIA_MODERATION_READ_CONTRACT,
	META_CAMPAIGN_GROUPS_CONTRACT,
	MediaModerationResponseSchema,
	mcpWireSchema,
	nullableWire,
	type OpenAiFetchData,
	type OpenAiSearchData,
	optionalWire,
	PHASE_1_TOOL_DEFINITIONS,
	PHASE_2_TOOL_DEFINITIONS,
	PHASE_3_TOOL_DEFINITIONS,
	PHASE_4_TOOL_DEFINITIONS,
	PHASE_ONBOARDING_TOOL_DEFINITIONS,
	PUBLIC_TRY_TOOL_DEFINITIONS,
	passthroughWire,
	ResultErrorRecoverySchema,
	registerSmartLinkThemePreviewResource,
	SHOP_HISTORY_TOOL_DEFINITION,
	SHOP_REBUY_TOOL_DEFINITIONS,
	SHOP_STATUS_TOOL_DEFINITIONS,
	SHOP_TOOL_DEFINITIONS,
	SHOP_VIDEO_TOOL_DEFINITIONS,
	SMART_CAMPAIGN_CREATIVE_TOOL_DEFINITION,
	SMART_LINK_THEME_PREVIEW_CONTRACT,
	SMART_LINK_THEME_PREVIEW_RESOURCE_URI,
	SMART_LINK_THEME_PREVIEW_TOOL_DEFINITION,
	SMART_LINK_UPDATE_OPERATION_TOOL_DEFINITIONS,
	SUPPORT_TOOL_DEFINITIONS,
	safeParseWire,
	type SendFeedbackData,
	unwrapWire,
	type WireSchema,
	wireJsonSchema,
	YouTubeChannelDataSchema,
} from "../schemas.js";
import type {
	ApplyForDistributionData,
	CreateSmartLinkFromSpotifyData,
	CreateSmartLinksFromSpotifyArtistData,
	GetArtistAnalyticsJsonData,
	GetArtistAnalyticsSummaryData,
	GetArtistData,
	GetArtistSummaryData,
	GetBillingData,
	GetBillingSummaryData,
	GetCampaignData,
	GetCampaignReadinessData,
	GetCampaignReadinessSummaryData,
	GetCampaignSummaryData,
	GetCurrentUserData,
	GetCurrentUserSummaryData,
	GetDistributionApplicationData,
	GetPlatformStatusData,
	GetPlatformStatusSummaryData,
	GetSmartLinkData,
	GetSmartLinkSummaryData,
	LaunchCampaignData,
	ListArtistsData,
	ListArtistsSummaryData,
	ListAvailableCountriesData,
	ListAvailableCountriesSummaryData,
	ListCampaignsJsonData,
	ListCampaignsSummaryData,
	ListMediaAssetsData,
	ListMediaAssetsSummaryData,
	ListSmartLinksData,
	ListSmartLinksSummaryData,
	ResultEnvelope,
	SearchData,
	SearchSummaryData,
	SmartLinkSettingsData,
	StartMetaConnectionData,
	StartYoutubeChannelLinkData,
	UpdateCampaignData,
	UpdateSmartLinkArtistSettingsData,
	UpdateSmartLinkData,
} from "../types.js";
import { DYNAMOI_MCP_VERSION } from "../version.js";
import {
	DYNAMOI_SKILLS_CAPABILITY,
	registerDynamoiEmbeddedSkills,
} from "./embedded-skills.js";
import {
	DYNAMOI_CHATGPT_APP_INSTRUCTIONS,
	DYNAMOI_MCP_INSTRUCTIONS,
} from "./instructions";
import { registerDynamoiPrompts } from "./prompts";
import {
	invokeMcpAdapter,
	McpHostFailure,
	type McpHostRunner,
	mcpHostCause,
	runMcpHostEffect,
} from "./effect-boundary.js";
import { registerDynamoiResources } from "./resources";
import {
	requestUrlElicitation,
	resumeUrlElicitation,
	type UrlElicitationOptions,
} from "./url-elicitation.js";
import {
	registerWorkspaceResource,
	WORKSPACE_METADATA,
} from "./workspace/resource";
import { WORKSPACE_TOOL_DEFINITION } from "./workspace/tool.js";
type DynamoiToolSecurityScheme =
	| {
			scopes: string[];
			type: "oauth2";
	  }
	| {
			type: "noauth";
	  };
/** A tool that needs no scopes is public and callable before sign-in. */
function buildDynamoiToolSecuritySchemes(
	scopes: readonly string[],
): DynamoiToolSecurityScheme[] {
	return scopes.length === 0
		? [{ type: "noauth" }]
		: [{ scopes: [...scopes], type: "oauth2" }];
}
type DynamoiToolMetadata = {
	securitySchemes: ReturnType<typeof buildDynamoiToolSecuritySchemes>;
	ui?: {
		resourceUri: string;
	};
	"openai/outputTemplate"?: string;
	"openai/ui"?: (typeof WORKSPACE_METADATA)["openai/ui"];
};
type DynamoiToolAnnotations = {
	destructiveHint: boolean;
	idempotentHint?: boolean;
	openWorldHint: boolean;
	readOnlyHint: boolean;
};
const DIRECTORY_DESCRIPTIVE_DATA_SCHEMAS = {
	dynamoi_get_meta_campaign_groups:
		META_CAMPAIGN_GROUPS_CONTRACT.mobile.responseSchema,
	dynamoi_get_campaign_management:
		CAMPAIGN_MANAGEMENT_READ_CONTRACT.mobile.responseSchema,
	dynamoi_get_account_overview: DynamoiAccountOverviewDescriptiveDataSchema,
	dynamoi_get_artist_analytics: passthroughWire(
		Schema.Struct({
			artistId: optionalWire(Schema.String),
			artistName: optionalWire(Schema.String),
			dateRange: optionalWire(
				Schema.Struct({ end: Schema.String, start: Schema.String }),
			),
			summary: optionalWire(Schema.String),
		}),
	),
	dynamoi_get_campaign: passthroughWire(
		extendWire(Schema.Struct(DescriptiveEntitySchema.fields), {
			artistId: optionalWire(Schema.String),
			contentTitle: optionalWire(Schema.String),
			nextActions: optionalWire(Schema.mutable(Schema.Array(Schema.String))),
			status: optionalWire(Schema.String),
		}),
	),
	dynamoi_get_platform_status: passthroughWire(
		Schema.Struct({
			artistId: optionalWire(Schema.String),
			artistName: optionalWire(Schema.String),
			platforms: optionalWire(passthroughWire(Schema.Struct({}))),
			summary: optionalWire(Schema.String),
		}),
	),
	dynamoi_get_smart_link: passthroughWire(
		extendWire(Schema.Struct(DescriptiveEntitySchema.fields), {
			artistId: optionalWire(Schema.String),
			artistName: optionalWire(Schema.String),
			nextActions: optionalWire(Schema.mutable(Schema.Array(Schema.String))),
			publishState: optionalWire(Schema.String),
			releaseTitle: optionalWire(Schema.String),
			theme: optionalWire(Schema.String),
		}),
	),
	dynamoi_get_youtube_channel_data: passthroughWire(
		Schema.Struct({
			artistId: optionalWire(Schema.String),
			channelName: optionalWire(nullableWire(Schema.String)),
			dataset: optionalWire(Schema.String),
			nextCursor: optionalWire(Schema.String),
			rowCount: optionalWire(Schema.Finite),
			summary: optionalWire(Schema.String),
		}),
	),
	dynamoi_list_artists: DynamoiArtistListDescriptiveDataSchema,
	dynamoi_list_campaigns: passthroughWire(
		Schema.Struct({
			campaigns: optionalWire(
				Schema.mutable(Schema.Array(DescriptiveEntitySchema)),
			),
			nextCursor: optionalWire(Schema.String),
			summary: optionalWire(Schema.String),
			totalCount: optionalWire(Schema.Finite),
		}),
	),
	dynamoi_preview_smart_link_themes: passthroughWire(
		Schema.Struct({
			artistName: Schema.String,
			releaseTitle: Schema.String,
			themes: Schema.mutable(Schema.Array(DescriptiveEntitySchema)),
		}),
	),
	dynamoi_search: passthroughWire(
		Schema.Struct({
			nextCursor: optionalWire(Schema.String),
			results: optionalWire(
				Schema.mutable(Schema.Array(DescriptiveEntitySchema)),
			),
			summary: optionalWire(Schema.String),
			totalCount: optionalWire(Schema.Finite),
		}),
	),
	dynamoi_update_smart_link_artist_settings: passthroughWire(
		extendWire(Schema.Struct(DescriptiveEntitySchema.fields), {
			artistId: optionalWire(Schema.String),
			artistName: optionalWire(Schema.String),
			defaultTheme: optionalWire(Schema.String),
			renderQueuedCount: optionalWire(Schema.Finite),
			renderWarning: optionalWire(nullableWire(Schema.String)),
		}),
	),
	dynamoi_update_smart_link_description: passthroughWire(
		extendWire(Schema.Struct(DescriptiveEntitySchema.fields), {
			artistId: optionalWire(Schema.String),
			artistName: optionalWire(Schema.String),
			defaultTheme: optionalWire(Schema.String),
			renderQueuedCount: optionalWire(Schema.Finite),
			renderWarning: optionalWire(nullableWire(Schema.String)),
		}),
	),
	fetch: DescriptiveEntitySchema,
	search: passthroughWire(
		Schema.Struct({
			results: optionalWire(
				Schema.mutable(Schema.Array(DescriptiveEntitySchema)),
			),
		}),
	),
} as const;
const advertisedToolOutputSchemaByKey = new Map<string, WireSchema>();

export function getAdvertisedToolOutputSchema(options: {
	canonical: WireSchema;
	toolName: string;
	toolProfile: DynamoiMcpToolProfile;
}): WireSchema {
	const cacheKey = `${options.toolProfile}:${options.toolName}`;
	const cached = advertisedToolOutputSchemaByKey.get(cacheKey);
	if (cached) return cached;
	let schema: WireSchema;
	if (options.toolProfile !== "directory") {
		if (options.toolName !== "dynamoi_get_youtube_channel_data") {
			return options.canonical;
		}
		schema = createOutputEnvelopeSchema(
			extendWire(YouTubeChannelDataSchema, {
				strategyGuideResource: unwrapWire(
					YouTubeChannelDataSchema.fields.strategyGuideResource,
				),
			}),
		);
	} else {
		const dataSchema =
			DIRECTORY_DESCRIPTIVE_DATA_SCHEMAS[
				options.toolName as keyof typeof DIRECTORY_DESCRIPTIVE_DATA_SCHEMAS
			];
		if (!dataSchema) {
			return options.canonical;
		}
		schema = passthroughWire(
			Schema.Struct({
				data: optionalWire(dataSchema),
				kind: optionalWire(Schema.String),
				message: optionalWire(Schema.String),
				...ResultErrorRecoverySchema.fields,
				status: enumWire(["success", "partial_success", "error"]),
			}),
		);
	}
	advertisedToolOutputSchemaByKey.set(cacheKey, schema);
	return schema;
}
function getDynamoiToolOAuthScopes(
	toolName: keyof typeof DYNAMOI_MCP_TOOL_SCOPES,
	providerScopes: readonly string[],
	toolProfile: DynamoiMcpToolProfile,
): readonly string[] {
	const requiredScopes = getDynamoiToolScopes(toolName, toolProfile);
	const missingScopes = requiredScopes.filter(
		(scope) => !providerScopes.includes(scope),
	);
	if (missingScopes.length > 0) {
		throw new Error(
			`MCP provider does not support ${toolName} scopes: ${missingScopes.join(", ")}`,
		);
	}
	return requiredScopes;
}
/**
 * `directory` is the review-safe catalog for agent-directory clients;
 * `full` is every tool.
 */
export type DynamoiMcpToolProfile = "full" | "directory";
type DynamoiToolRegistrationDescriptor = {
	description: string;
	destructiveHint: boolean;
	idempotentHint?: boolean;
	name: string;
	openWorldHint: boolean;
	profiles?: Readonly<Record<DynamoiMcpToolProfile, "advertised" | "excluded">>;
	outputSchema: WireSchema;
	readOnlyHint: boolean;
	schema: WireSchema;
	title: string;
};
const DYNAMOI_TOOL_DEFINITIONS = [
	ARTIST_INTAKE_TOOL_DEFINITION,
	...ACCOUNT_SETTINGS_TOOL_DEFINITIONS,
	...DELETE_ACCOUNT_TOOL_DEFINITIONS,
	WORKSPACE_TOOL_DEFINITION,
	DYNAMOI_ABOUT_TOOL_DEFINITION,
	...PUBLIC_TRY_TOOL_DEFINITIONS,
	...PHASE_1_TOOL_DEFINITIONS,
	...PHASE_ONBOARDING_TOOL_DEFINITIONS,
	...PHASE_2_TOOL_DEFINITIONS,
	...PHASE_3_TOOL_DEFINITIONS,
	SMART_CAMPAIGN_CREATIVE_TOOL_DEFINITION,
	DRAFT_MEDIA_READ_TOOL_DEFINITION,
	{
		...MEDIA_MODERATION_READ_CONTRACT.mcp.definition,
		outputSchema: createOutputEnvelopeSchema(MediaModerationResponseSchema),
	},
	...DISTRIBUTION_TOOL_DEFINITIONS,
	...SHOP_TOOL_DEFINITIONS,
	SHOP_HISTORY_TOOL_DEFINITION,
	...SHOP_VIDEO_TOOL_DEFINITIONS,
	...SHOP_REBUY_TOOL_DEFINITIONS,
	...SHOP_STATUS_TOOL_DEFINITIONS,
	...SUPPORT_TOOL_DEFINITIONS,
	SMART_LINK_THEME_PREVIEW_TOOL_DEFINITION,
	...PHASE_4_TOOL_DEFINITIONS,
	...SMART_LINK_UPDATE_OPERATION_TOOL_DEFINITIONS,
	...FULL_SMART_LINK_STUDIO_TOOL_DEFINITIONS,
] as const satisfies readonly DynamoiToolRegistrationDescriptor[];
// Keep the public name union separate from the schema-rich source tuple.
const DYNAMOI_TOOL_NAMES = DYNAMOI_TOOL_DEFINITIONS.map(
	(definition) => definition.name,
);
type DynamoiToolName = (typeof DYNAMOI_TOOL_NAMES)[number];
type DynamoiToolDefinition = Omit<DynamoiToolRegistrationDescriptor, "name"> & {
	name: DynamoiToolName;
};
const MUTATING_TOOL_NAMES = new Set<string>(
	DYNAMOI_TOOL_DEFINITIONS.filter((definition) => !definition.readOnlyHint).map(
		(definition) => definition.name,
	),
);
const DIRECTORY_EXCLUDED_TOOL_NAMES = new Set<string>([
	"dynamoi_add_campaign_funds",
	"dynamoi_launch_campaign",
	"dynamoi_update_campaign",
	"dynamoi_shop_create_checkout",
	"dynamoi_shop_get_quote",
	"dynamoi_shop_list_orders",
	"dynamoi_set_artist_billing_country",
	"dynamoi_get_resume_funding",
	"dynamoi_delete_account",
]);
const DIRECTORY_ONLY_TOOL_NAMES = new Set<string>([
	"dynamoi_update_smart_link_artist_settings",
	"dynamoi_update_smart_link_description",
]);
const FULL_PROFILE_DESCRIPTIONS: Record<string, string> = {
	dynamoi_get_artist_analytics: ARTIST_ANALYTICS_CONTRACT.mcp.descriptions.full,
	dynamoi_get_billing: BILLING_READ_MCP.descriptions.full,
	dynamoi_preview_smart_link_themes:
		SMART_LINK_THEME_PREVIEW_CONTRACT.mcp.descriptions.full,
};
// The split aliases exist only in the directory catalog; full-profile
// clients retain the original approved multi-action schema.
const ALL_TOOL_DEFINITIONS: readonly DynamoiToolDefinition[] = [
	...DYNAMOI_TOOL_DEFINITIONS,
];

const FULL_PROFILE_TOOL_DEFINITIONS: readonly DynamoiToolDefinition[] =
	ALL_TOOL_DEFINITIONS.filter((definition) =>
		definition.profiles
			? definition.profiles.full === "advertised"
			: !DIRECTORY_ONLY_TOOL_NAMES.has(definition.name),
	).map((definition) => ({
		...definition,
		description:
			FULL_PROFILE_DESCRIPTIONS[definition.name] ?? definition.description,
	}));

const DIRECTORY_PROFILE_TOOL_DEFINITIONS: readonly DynamoiToolDefinition[] =
	ALL_TOOL_DEFINITIONS.filter((definition) =>
		definition.profiles
			? definition.profiles.directory === "advertised"
			: !DIRECTORY_EXCLUDED_TOOL_NAMES.has(definition.name),
	);

function getCachedProfileToolDefinitions(
	toolProfile: DynamoiMcpToolProfile,
): readonly DynamoiToolDefinition[] {
	return toolProfile === "full"
		? FULL_PROFILE_TOOL_DEFINITIONS
		: DIRECTORY_PROFILE_TOOL_DEFINITIONS;
}

export function getDynamoiToolDefinitions(options?: {
	toolProfile?: DynamoiMcpToolProfile;
}): DynamoiToolDefinition[] {
	return [
		...getCachedProfileToolDefinitions(options?.toolProfile ?? "directory"),
	];
}
/** Retained campaign receipts follow the frozen wire codec, whose partial message is optional. */
type WireEnvelope<T> =
	| Exclude<ResultEnvelope<T>, { status: "partial_success" }>
	| { status: "partial_success"; data: T; message?: string | undefined };

export type Phase3Adapter = {
	shopAttachVideo(input: unknown): Promise<ResultEnvelope<unknown>>;
	shopReplaceVideo(input: unknown): Promise<ResultEnvelope<unknown>>;
	shopRebuyCustom(input: unknown): Promise<ResultEnvelope<unknown>>;
	shopRebuyPresets(input: unknown): Promise<ResultEnvelope<unknown>>;
	shopRebuyCheckout(input: unknown): Promise<ResultEnvelope<unknown>>;
	shopPurchaseHistory(input: unknown): Promise<ResultEnvelope<unknown>>;
	pauseShopPromotion(input: unknown): Promise<ResultEnvelope<unknown>>;
	resumeShopPromotion(input: unknown): Promise<ResultEnvelope<unknown>>;
	restartShopPromotion(input: unknown): Promise<ResultEnvelope<unknown>>;
	about?(input: {
		toolProfile?: DynamoiMcpToolProfile | undefined;
	}): Promise<
		| ReturnType<typeof getDynamoiAbout>
		| Extract<ResultEnvelope<never>, { status: "error" }>
	>;
	checkSpotifyPopularity(input: unknown): Promise<ResultEnvelope<unknown>>;
	auditYouTubeChannel(input: unknown): Promise<ResultEnvelope<unknown>>;
	deleteAccount(input: unknown): Promise<ResultEnvelope<object>>;
	getActionCenter(input: unknown): Promise<ResultEnvelope<unknown>>;
	getTeam(input: unknown): Promise<ResultEnvelope<unknown>>;
	getArtistBillingCountry(input: unknown): Promise<ResultEnvelope<object>>;
	manageTeam(input: unknown): Promise<ResultEnvelope<unknown>>;
	getAuditLog(input: unknown): Promise<ResultEnvelope<unknown>>;
	claimReferralCode(input: unknown): Promise<ResultEnvelope<unknown>>;
	getReferrals(input: unknown): Promise<ResultEnvelope<unknown>>;
	getEarnings(input: unknown): Promise<ResultEnvelope<unknown>>;
	updateAccountProfile(input: unknown): Promise<ResultEnvelope<object>>;
	setArtistBillingCountry(input: unknown): Promise<ResultEnvelope<object>>;
	openWorkspace(
		input: unknown,
	): Promise<ResultEnvelope<import("./workspace/data.js").WorkspaceData>>;
	onboardArtist(input: unknown): Promise<ResultEnvelope<object>>;
	applyForDistribution(
		input: unknown,
	): Promise<ResultEnvelope<ApplyForDistributionData>>;
	getCurrentUser(
		input: unknown,
	): Promise<ResultEnvelope<GetCurrentUserData | GetCurrentUserSummaryData>>;
	prepareDistributionRelease(
		input: unknown,
	): Promise<ResultEnvelope<Record<string, unknown>>>;
	getDistributionStatus(
		input: unknown,
	): Promise<ResultEnvelope<Record<string, unknown>>>;
	getDistributionApplication(
		input: unknown,
	): Promise<ResultEnvelope<GetDistributionApplicationData>>;
	listArtists(
		input: unknown,
	): Promise<
		ResultEnvelope<
			| ListArtistsData
			| ListArtistsSummaryData
			| typeof DynamoiArtistListDescriptiveDataSchema.Type
		>
	>;
	search(
		input: unknown,
	): Promise<ResultEnvelope<SearchData | SearchSummaryData>>;
	openAiSearch(input: unknown): Promise<ResultEnvelope<OpenAiSearchData>>;
	openAiFetch(input: unknown): Promise<ResultEnvelope<OpenAiFetchData>>;
	getArtist(
		input: unknown,
	): Promise<ResultEnvelope<GetArtistData | GetArtistSummaryData>>;
	getArtistAnalytics(
		input: unknown,
	): Promise<
		ResultEnvelope<
			| GetArtistAnalyticsJsonData
			| GetArtistAnalyticsSummaryData
			| typeof DIRECTORY_DESCRIPTIVE_DATA_SCHEMAS.dynamoi_get_artist_analytics.Type
		>
	>;
	getDynamoiScore(
		input: unknown,
	): Promise<
		ResultEnvelope<import("../insights/dynamoi-score.js").DynamoiScore>
	>;
	getGrowthAudit(input: unknown): Promise<ResultEnvelope<unknown>>;
	getPlaylistAnalytics(input: unknown): Promise<ResultEnvelope<unknown>>;
	exportAudienceRows(input: unknown): Promise<ResultEnvelope<unknown>>;
	getAudienceAnalytics(input: unknown): Promise<ResultEnvelope<unknown>>;
	getMetaCampaignGroups(input: unknown): Promise<ResultEnvelope<unknown>>;
	getCampaignManagement(input: unknown): Promise<ResultEnvelope<unknown>>;
	listCampaignDrafts(input: unknown): Promise<ResultEnvelope<unknown>>;
	listCampaigns(
		input: unknown,
	): Promise<ResultEnvelope<ListCampaignsJsonData | ListCampaignsSummaryData>>;
	getCampaign(
		input: unknown,
	): Promise<ResultEnvelope<GetCampaignData | GetCampaignSummaryData>>;
	addCampaignFunds(
		input: unknown,
	): Promise<ResultEnvelope<Record<string, unknown>>>;
	getResumeFunding(input: unknown): Promise<
		ResultEnvelope<
			| GetResumeFundingData
			| {
					summary: string;
			  }
		>
	>;
	getBilling(input: unknown): Promise<
		ResultEnvelope<
			| GetBillingData
			| GetBillingSummaryData
			| {
					contractVersion: number;
					revision: string;
					currency: string;
					canManageBilling: boolean;
					canLaunchCampaigns: boolean;
			  }
		>
	>;
	startMetaConnection(
		input: unknown,
	): Promise<ResultEnvelope<StartMetaConnectionData>>;
	getPlatformStatus(
		input: unknown,
	): Promise<
		ResultEnvelope<GetPlatformStatusData | GetPlatformStatusSummaryData>
	>;
	startYoutubeChannelLink(
		input: unknown,
	): Promise<ResultEnvelope<StartYoutubeChannelLinkData>>;
	listAvailableCountries(
		input: unknown,
	): Promise<
		ResultEnvelope<
			ListAvailableCountriesData | ListAvailableCountriesSummaryData
		>
	>;
	getCampaignReadiness(
		input: unknown,
	): Promise<
		ResultEnvelope<GetCampaignReadinessData | GetCampaignReadinessSummaryData>
	>;
	smartCampaignAdCopy(input: unknown): Promise<ResultEnvelope<unknown>>;
	readCampaignDraftMedia(input: unknown): Promise<ResultEnvelope<unknown>>;
	smartCampaignCreative(input: unknown): Promise<ResultEnvelope<unknown>>;
	manageYoutubeDraft(input: unknown): Promise<ResultEnvelope<unknown>>;
	updateCampaign(input: unknown): Promise<WireEnvelope<UpdateCampaignData>>;
	readMediaModeration(
		input: unknown,
	): Promise<ResultEnvelope<(typeof MediaModerationResponseSchema)["Type"]>>;
	listMediaAssets(
		input: unknown,
	): Promise<ResultEnvelope<ListMediaAssetsData | ListMediaAssetsSummaryData>>;
	launchCampaign(input: unknown): Promise<ResultEnvelope<LaunchCampaignData>>;
	createSmartLinkFromSpotify(
		input: unknown,
	): Promise<ResultEnvelope<CreateSmartLinkFromSpotifyData>>;
	createSmartLinksFromSpotifyArtist(
		input: unknown,
	): Promise<ResultEnvelope<CreateSmartLinksFromSpotifyArtistData>>;
	previewSmartLinkThemes(input: unknown): Promise<ResultEnvelope<unknown>>;
	listSmartLinks(
		input: unknown,
	): Promise<ResultEnvelope<ListSmartLinksData | ListSmartLinksSummaryData>>;
	getSmartLink(
		input: unknown,
	): Promise<
		ResultEnvelope<
			| GetSmartLinkData
			| GetSmartLinkSummaryData
			| typeof DIRECTORY_DESCRIPTIVE_DATA_SCHEMAS.dynamoi_get_smart_link.Type
		>
	>;
	getSmartLinkArtistSettings(
		input: unknown,
	): Promise<ResultEnvelope<SmartLinkSettingsData>>;
	getYouTubeChannelData(
		input: unknown,
	): Promise<ResultEnvelope<GetYouTubeChannelDataData>>;
	updateSmartLink(
		input: unknown,
	): Promise<
		ResultEnvelope<UpdateSmartLinkData | UpdateSmartLinkArtistSettingsData>
	>;
	updateSmartLinkArtistHubSettings(
		input: unknown,
	): Promise<ResultEnvelope<UpdateSmartLinkArtistSettingsData>>;
	smartLinkControls(input: unknown): Promise<ResultEnvelope<unknown>>;
	updateSmartLinkReleaseSettings(
		input: unknown,
	): Promise<ResultEnvelope<UpdateSmartLinkData>>;
	shopListOrders(
		input: unknown,
	): Promise<ResultEnvelope<DynamoiShopOrdersData>>;
	shopGetQuote(input: unknown): Promise<ResultEnvelope<DynamoiShopQuoteData>>;
	shopCreateCheckout(
		input: unknown,
	): Promise<ResultEnvelope<DynamoiShopCheckoutData>>;
	contactSupport(input: unknown): Promise<ResultEnvelope<ContactSupportData>>;
	sendFeedback(input: unknown): Promise<ResultEnvelope<SendFeedbackData>>;
};
type NativeTool<Method, E> = Method extends (
	input: infer Input,
) => Promise<infer Output>
	? (input: Input) => Effect.Effect<Output, E>
	: Method;

export type NativePhase3Adapter<E = McpHostFailure> = {
	[Key in keyof Phase3Adapter]: NativeTool<Phase3Adapter[Key], E>;
};
type McpAdapter = Phase3Adapter | NativePhase3Adapter;

class McpAdapterService extends Context.Service<
	McpAdapterService,
	McpAdapter
>()("@dynamoi/mcp/server/create-server/McpAdapterService") {}

type DynamoiToolDispatcher = (
	adapter: McpAdapter,
	input: unknown,
	toolProfile?: DynamoiMcpToolProfile,
) =>
	Promise<WireEnvelope<unknown>> | Effect.Effect<WireEnvelope<unknown>, Error>;
type NormalizedEnvelope = object | string | number | boolean | null | undefined;
const RECOVERY_METADATA_FIELDS = [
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
function normalizeKnownErrorRecovery(
	envelope: unknown,
	toolName: string,
): NormalizedEnvelope {
	if (
		envelope === null ||
		envelope === undefined ||
		typeof envelope === "string" ||
		typeof envelope === "number" ||
		typeof envelope === "boolean"
	) {
		return envelope;
	}
	if (typeof envelope !== "object" || Array.isArray(envelope)) {
		return typeof envelope === "object" ? envelope : null;
	}
	let record = envelope as Record<string, unknown>;
	if (record["status"] !== "error") {
		return record;
	}
	if (toolName === "dynamoi_update_campaign" && "commandAdmission" in record) {
		const { commandAdmission: _commandAdmission, ...publicRecord } = record;
		record = publicRecord;
	}
	if (
		record["kind"] !== "unknown" ||
		!MUTATING_TOOL_NAMES.has(toolName) ||
		RECOVERY_METADATA_FIELDS.some((field) => record[field] !== undefined) ||
		typeof record["message"] !== "string"
	)
		return record;
	// The host supplies typed recovery. Unknown writes always require a status check.
	return {
		...record,
		code: "UNKNOWN_EFFECT",
		nextAction: {
			kind: "read_status",
			reason:
				"Inspect the existing operation or resource identity before retrying.",
		},
		prerequisite:
			"The existing operation or resource identity must be inspected before replaying.",
		retryable: false,
	};
}
/** One method per authenticated binding. Resource reads use the same guards as tools. */
export const DYNAMOI_ADAPTER_OPERATIONS = Object.freeze({
	about: "dynamoi_about",
	auditYouTubeChannel: "dynamoi_audit_youtube_channel",
	checkSpotifyPopularity: "dynamoi_check_spotify_popularity",
	addCampaignFunds: "dynamoi_add_campaign_funds",
	applyForDistribution: "dynamoi_apply_for_distribution",
	claimReferralCode: "dynamoi_claim_referral_code",
	contactSupport: "dynamoi_contact_support",
	createSmartLinkFromSpotify: "dynamoi_create_smart_link_from_spotify",
	createSmartLinksFromSpotifyArtist:
		"dynamoi_create_smart_links_from_spotify_artist",
	deleteAccount: "dynamoi_delete_account",
	getActionCenter: "dynamoi_get_action_center",
	getArtist: "dynamoi_get_artist",
	getArtistAnalytics: "dynamoi_get_artist_analytics",
	getArtistBillingCountry: "dynamoi_get_artist_billing_country",
	exportAudienceRows: "dynamoi_export_audience_rows",
	getAudienceAnalytics: "dynamoi_get_audience_analytics",
	getAuditLog: "dynamoi_get_audit_log",
	getBilling: "dynamoi_get_billing",
	getCampaign: "dynamoi_get_campaign",
	getCampaignReadiness: "dynamoi_get_campaign_readiness",
	getCurrentUser: "dynamoi_get_account_overview",
	getDistributionStatus: "dynamoi_get_distribution_status",
	getEarnings: "dynamoi_get_earnings",
	getDynamoiScore: "dynamoi_get_dynamoi_score",
	getGrowthAudit: "dynamoi_get_growth_audit",
	getPlatformStatus: "dynamoi_get_platform_status",
	getPlaylistAnalytics: "dynamoi_get_playlist_analytics",
	getReferrals: "dynamoi_get_referrals",
	getResumeFunding: "dynamoi_get_resume_funding",
	getSmartLink: "dynamoi_get_smart_link",
	getSmartLinkArtistSettings: "dynamoi_get_smart_link_artist_settings",
	getTeam: "dynamoi_get_team",
	getYouTubeChannelData: "dynamoi_get_youtube_channel_data",
	launchCampaign: "dynamoi_launch_campaign",
	listArtists: "dynamoi_list_artists",
	listAvailableCountries: "dynamoi_list_available_countries",
	listCampaignDrafts: "dynamoi_list_campaign_drafts",
	getMetaCampaignGroups: "dynamoi_get_meta_campaign_groups",
	getCampaignManagement: "dynamoi_get_campaign_management",
	listCampaigns: "dynamoi_list_campaigns",
	readMediaModeration: "dynamoi_read_media_moderation",
	listSmartLinks: "dynamoi_list_smart_links",
	manageTeam: "dynamoi_manage_team",
	manageYoutubeDraft: "dynamoi_manage_youtube_draft",
	onboardArtist: "dynamoi_onboard_artist",
	openAiFetch: "fetch",
	openAiSearch: "search",
	openWorkspace: "dynamoi_open_workspace",
	prepareDistributionRelease: "dynamoi_prepare_distribution_release",
	previewSmartLinkThemes: "dynamoi_preview_smart_link_themes",
	search: "dynamoi_search",
	sendFeedback: "dynamoi_send_feedback",
	setArtistBillingCountry: "dynamoi_set_artist_billing_country",
	shopCreateCheckout: "dynamoi_shop_create_checkout",
	shopGetQuote: "dynamoi_shop_get_quote",
	pauseShopPromotion: "dynamoi_pause_shop_promotion",
	resumeShopPromotion: "dynamoi_resume_shop_promotion",
	restartShopPromotion: "dynamoi_restart_shop_promotion",
	shopAttachVideo: "dynamoi_attach_shop_order_video",
	shopReplaceVideo: "dynamoi_replace_shop_promotion_video",
	shopRebuyCustom: "dynamoi_quote_shop_rebuy_custom",
	shopRebuyPresets: "dynamoi_estimate_shop_rebuy_packages",
	shopRebuyCheckout: "dynamoi_prepare_shop_rebuy_checkout",
	shopPurchaseHistory: "dynamoi_get_shop_purchase_history",
	shopListOrders: "dynamoi_shop_list_orders",
	smartCampaignAdCopy: "dynamoi_smart_campaign_ad_copy",
	readCampaignDraftMedia: "dynamoi_read_campaign_draft_media",
	smartCampaignCreative: "dynamoi_manage_smart_campaign_creative",
	smartLinkControls: "dynamoi_smart_link_controls",
	startMetaConnection: "dynamoi_start_meta_connection",
	startYoutubeChannelLink: "dynamoi_start_youtube_channel_link",
	updateAccountProfile: "dynamoi_update_account_profile",
	updateCampaign: "dynamoi_update_campaign",
	updateSmartLink: "dynamoi_update_smart_link",
	updateSmartLinkArtistHubSettings:
		"dynamoi_update_smart_link_artist_hub_settings",
	updateSmartLinkReleaseSettings: "dynamoi_update_smart_link_release_settings",
} as const satisfies Record<
	Exclude<
		keyof Phase3Adapter,
		"listMediaAssets" | "getDistributionApplication"
	>,
	| DynamoiToolName
	| "dynamoi_get_artist"
	| "dynamoi_get_smart_link_artist_settings"
>);

// Resource-only methods have no tools/list entry. Two legacy actions share updateSmartLink.
const DYNAMOI_TOOL_DISPATCHERS = {
	...Record.mapEntries(
		Struct.omit(DYNAMOI_ADAPTER_OPERATIONS, [
			"about",
			"getArtist",
			"getSmartLinkArtistSettings",
		]),
		(name, method) => [
			name,
			((adapter, input) =>
				adapter[method](input)) satisfies DynamoiToolDispatcher,
		],
	),
	// Compatibility aliases forward their input to one owner without another transformation.
	dynamoi_list_media_assets: (adapter, input) => adapter.listMediaAssets(input),
	dynamoi_get_distribution_application: (adapter, input) =>
		adapter.getDistributionApplication(input),
	dynamoi_about: (adapter, _input, toolProfile) =>
		adapter.about?.({ toolProfile }) ??
		Effect.succeed(getDynamoiAbout({ toolProfile })),
	dynamoi_update_smart_link_artist_settings: (adapter, input) =>
		adapter.updateSmartLink({
			...(input as Record<string, unknown>),
			action: "update_artist_settings",
		}),
	dynamoi_update_smart_link_description: (adapter, input) =>
		adapter.updateSmartLink({
			...(input as Record<string, unknown>),
			action: "update_description",
		}),
} satisfies Record<DynamoiToolName, DynamoiToolDispatcher>;
/** Longest a tool response waits for the host's observer before answering. */
const DEFAULT_OBSERVER_TIMEOUT_MS = 3000;
/**
 * Runs the host observer without letting it change or delay a tool result.
 * Throws, rejections and hangs are all absorbed: a hung observer is abandoned
 * after the timeout and any late rejection is swallowed, so it can never
 * become an unhandled rejection or a second outcome.
 */
const runObserverBounded = (
	observe: () => Effect.Effect<void, McpHostFailure>,
	timeoutMs: number,
) =>
	Effect.suspend(observe).pipe(
		Effect.ignoreCause,
		Effect.timeoutOption(timeoutMs),
		Effect.asVoid,
	);
// Observers see a thrown value without being able to break it: any throwing step,
// including a proxy's instanceof trap or a custom error accessor, is skipped.
const cloneForObserver = Option.liftThrowable((value: unknown): unknown =>
	structuredClone(value),
);
const isErrorValue = Option.liftThrowable(
	(value: object): value is Error => value instanceof Error,
);
const readErrorText = (error: Error, key: "name" | "message" | "stack") =>
	Option.filter(
		Option.liftThrowable((): unknown => error[key])(),
		(text): text is string => typeof text === "string",
	);
function snapshotForObserver(value: unknown) {
	const cloned = cloneForObserver(value);
	if (Option.isSome(cloned)) {
		return cloned.value;
	}
	if (
		value === null ||
		(typeof value !== "object" && typeof value !== "function")
	) {
		return value;
	}
	if (Option.getOrElse(isErrorValue(value), () => false)) {
		const error = value as Error;
		const snapshot = new Error(
			"The thrown error could not be cloned for observation.",
		);
		for (const key of ["name", "message", "stack"] as const) {
			const text = readErrorText(error, key);
			if (Option.isSome(text)) {
				snapshot[key] = text.value;
			}
		}
		return snapshot;
	}
	return {
		kind: "unknown",
		message: "The thrown value could not be cloned for observation.",
	};
}
function asTextResult(envelope: unknown) {
	const isToolError =
		Boolean(envelope) &&
		typeof envelope === "object" &&
		(
			envelope as {
				status?: unknown;
			}
		).status === "error";
	const plainText = (() => {
		if (!envelope || typeof envelope !== "object") {
			return JSON.stringify(envelope);
		}
		const status = (
			envelope as {
				status?: unknown;
			}
		).status;
		if (status === "error") {
			const message = (
				envelope as {
					message?: unknown;
				}
			).message;
			return typeof message === "string" && message.trim().length > 0
				? message
				: JSON.stringify(envelope);
		}
		const data = (
			envelope as {
				data?: unknown;
			}
		).data;
		if (data && typeof data === "object") {
			const summary = (
				data as {
					summary?: unknown;
				}
			).summary;
			if (typeof summary === "string" && summary.trim().length > 0) {
				return summary;
			}
		}
		return JSON.stringify(envelope);
	})();
	type McpToolCallResult = {
		content: Array<{
			text: string;
			type: "text";
		}>;
		structuredContent: Record<string, unknown>;
		isError?: boolean;
	};
	const result: McpToolCallResult = {
		content: [{ text: plainText, type: "text" as const }],
		structuredContent: envelope as Record<string, unknown>,
	};
	if (isToolError) {
		result.isError = true;
	}
	return result;
}
export function invalidToolOutputEnvelope(
	toolName: string,
): ResultEnvelope<never> {
	return {
		code: "OUTPUT_INVALID",
		kind: "validation",
		message: `Tool ${toolName} returned an invalid result shape.`,
		nextAction: {
			kind: "read_status",
			reason: "Inspect the existing operation identity before retrying.",
		},
		prerequisite:
			"The existing operation or resource identity must be inspected before replaying.",
		retryable: false,
		status: "error",
	};
}
export function asValidatedTextResult(options: {
	envelope: unknown;
	outputSchema: WireSchema;
	toolName: string;
}) {
	const envelope = normalizeKnownErrorRecovery(
		options.envelope,
		options.toolName,
	);
	const parsed = safeParseWire(options.outputSchema, envelope);
	if (!parsed.success) {
		return asTextResult(invalidToolOutputEnvelope(options.toolName));
	}
	return asTextResult(envelope);
}
// Lists vary by the caller's authorization, so clients may reuse them briefly
// but never share them across principals.
const PRIVATE_LIST_CACHE_HINT: CacheHint = {
	cacheScope: "private",
	ttlMs: 60000,
};
const DYNAMOI_CACHE_HINTS: NonNullable<ServerOptions["cacheHints"]> = {
	"prompts/list": PRIVATE_LIST_CACHE_HINT,
	"resources/list": PRIVATE_LIST_CACHE_HINT,
	"resources/templates/list": PRIVATE_LIST_CACHE_HINT,
	"server/discover": PRIVATE_LIST_CACHE_HINT,
	"tools/list": PRIVATE_LIST_CACHE_HINT,
};
type JsonSchemaObject = Record<string, unknown>;
function isObjectShapedJsonSchema(schema: JsonSchemaObject): boolean {
	if (schema["type"] !== undefined) {
		return schema["type"] === "object";
	}
	if (
		[
			"properties",
			"patternProperties",
			"additionalProperties",
			"required",
		].some((key) => key in schema)
	) {
		return true;
	}
	return ["oneOf", "anyOf", "allOf"].some((key) => {
		const members = schema[key];
		return (
			Array.isArray(members) &&
			members.length > 0 &&
			members.every(
				(member) =>
					typeof member === "object" &&
					member !== null &&
					isObjectShapedJsonSchema(member as JsonSchemaObject),
			)
		);
	});
}
const advertisedInputSchemaCache = new WeakMap<WireSchema, JsonSchemaObject>();
const advertisedOutputSchemaCache = new WeakMap<WireSchema, JsonSchemaObject>();
const wireSchemaCache = new WeakMap<
	WireSchema,
	ReturnType<typeof mcpWireSchema>
>();
const advertisedToolsCache = new Map<string, readonly AdvertisedTool[]>();
const MAX_ADVERTISED_TOOLS_CACHE_ENTRIES = 16;

type CachedToolCatalogEntry = {
	annotations: DynamoiToolAnnotations;
	def: DynamoiToolDefinition;
	dispatcher: (typeof DYNAMOI_TOOL_DISPATCHERS)[DynamoiToolName];
	meta: DynamoiToolMetadata;
	outputSchema: WireSchema;
	title: string;
};

type CachedToolCatalog = {
	byName: ReadonlyMap<string, CachedToolCatalogEntry>;
	entries: readonly CachedToolCatalogEntry[];
};

const toolCatalogCache = new Map<string, CachedToolCatalog>();
const MAX_TOOL_CATALOG_CACHE_ENTRIES = 16;

function getCachedToolCatalog(
	toolProfile: DynamoiMcpToolProfile,
	oauthScopes: readonly string[],
	cacheKey: string,
): CachedToolCatalog {
	const cached = toolCatalogCache.get(cacheKey);
	if (cached) return cached;
	const entries: CachedToolCatalogEntry[] = [];
	const byName = new Map<string, CachedToolCatalogEntry>();
	for (const def of getCachedProfileToolDefinitions(toolProfile)) {
		const title = def.title;
		const dispatcher = DYNAMOI_TOOL_DISPATCHERS[def.name];
		const idempotentHint =
			"idempotentHint" in def && typeof def.idempotentHint === "boolean"
				? def.idempotentHint
				: undefined;
		const meta: DynamoiToolMetadata = {
			securitySchemes: buildDynamoiToolSecuritySchemes(
				getDynamoiToolOAuthScopes(def.name, oauthScopes, toolProfile),
			),
		};
		if (def.name === "dynamoi_preview_smart_link_themes") {
			meta["openai/outputTemplate"] = SMART_LINK_THEME_PREVIEW_RESOURCE_URI;
			meta.ui = { resourceUri: SMART_LINK_THEME_PREVIEW_RESOURCE_URI };
		}
		if (def.name === "dynamoi_open_workspace") {
			Object.assign(meta, WORKSPACE_METADATA);
		}
		const annotations: DynamoiToolAnnotations = {
			destructiveHint: def.destructiveHint,
			openWorldHint: def.openWorldHint,
			readOnlyHint: def.readOnlyHint,
		};
		if (typeof idempotentHint === "boolean") {
			annotations.idempotentHint = idempotentHint;
		}
		const outputSchema = getAdvertisedToolOutputSchema({
			canonical: def.outputSchema,
			toolName: def.name,
			toolProfile,
		});
		const entry: CachedToolCatalogEntry = {
			annotations,
			def,
			dispatcher,
			meta,
			outputSchema,
			title,
		};
		entries.push(entry);
		byName.set(def.name, entry);
	}
	if (toolCatalogCache.size >= MAX_TOOL_CATALOG_CACHE_ENTRIES) {
		toolCatalogCache.clear();
	}
	const catalog: CachedToolCatalog = { byName, entries };
	toolCatalogCache.set(cacheKey, catalog);
	return catalog;
}

function selectToolEntriesToRegister(
	catalog: CachedToolCatalog,
	registeredToolNames: readonly string[] | undefined,
): readonly CachedToolCatalogEntry[] {
	if (registeredToolNames === undefined) {
		return catalog.entries;
	}
	if (registeredToolNames.length === 0) {
		return [];
	}
	const selected: CachedToolCatalogEntry[] = [];
	const seen = new Set<string>();
	for (const toolName of registeredToolNames) {
		if (seen.has(toolName)) continue;
		const entry = catalog.byName.get(toolName);
		if (!entry) {
			return catalog.entries;
		}
		seen.add(toolName);
		selected.push(entry);
	}
	return selected;
}

function cachedMcpWireSchema(
	schema: WireSchema,
): ReturnType<typeof mcpWireSchema> {
	const cached = wireSchemaCache.get(schema);
	if (cached) return cached;
	const compiled = mcpWireSchema(schema);
	wireSchemaCache.set(schema, compiled);
	return compiled;
}

/** The JSON Schema the SDK would advertise, without the `$schema` dialect key. */
function toAdvertisedJsonSchema(
	schema: WireSchema,
	io: "input" | "output",
): JsonSchemaObject {
	const cache =
		io === "input" ? advertisedInputSchemaCache : advertisedOutputSchemaCache;
	const cached = cache.get(schema);
	if (cached) return cached;
	// Some MCP clients reject schemas that carry `$schema`; it is informational.
	const { $schema: _dialect, ...jsonSchema } = wireJsonSchema(schema, {
		io,
		target: "draft-2020-12",
	}) as JsonSchemaObject;
	const result =
		jsonSchema["type"] === undefined &&
		(io === "input" || isObjectShapedJsonSchema(jsonSchema))
			? { type: "object", ...jsonSchema }
			: jsonSchema;
	cache.set(schema, result);
	return result;
}
type AdvertisedTool = Tool & {
	securitySchemes: DynamoiToolMetadata["securitySchemes"];
};
type ToolObservation = {
	durationMs: number;
	error?: unknown;
	result?: unknown;
	toolName: string;
};

type McpServerOptions = {
	/**
	 * Runs before a tool dispatches. A returned result answers the call
	 * instead, for example an OAuth step-up challenge the host detected.
	 */
	authorizeToolCall?: (toolName: string) => CallToolResult | undefined;
	/** Bounds how long a tool response waits for `onToolCall`. */
	observerTimeoutMs?: number;
	oauthScopes?: readonly string[];
	/**
	 * When provided, registers only these tool handlers instead of the full
	 * profile catalog (e.g. `[]` for discovery-only requests or `[toolName]`
	 * for a single `tools/call`). Falls back to full registration if omitted
	 * or if any requested name is not in the profile catalog.
	 */
	registeredToolNames?: readonly string[] | undefined;
	/**
	 * Signed state for stateless URL-mode elicitation of browser handoffs.
	 * Honored only on the full profile; absent, handoffs stay plain URLs.
	 */
	urlElicitation?: UrlElicitationOptions | undefined;
	toolProfile?: DynamoiMcpToolProfile;
	uiDomain?: string | undefined;
	websiteUrl?: string;
};

function observeLegacyToolCall(
	observe: (input: ToolObservation) => Promise<void> | void,
	input: ToolObservation,
) {
	return Effect.tryPromise({
		try: () => Promise.resolve(observe(input)),
		catch: (cause) => new McpHostFailure({ cause }),
	});
}

export function createDynamoiMcpServer(
	options: McpServerOptions & {
		adapter: Phase3Adapter;
		onToolCall?: (input: ToolObservation) => Promise<void> | void;
	},
): McpServer {
	const { onToolCall: observe, ...serverOptions } = options;
	return createMcpServer({
		...serverOptions,
		...(observe
			? {
					onToolCall: (input) => observeLegacyToolCall(observe, input),
				}
			: {}),
	});
}

export function createNativeDynamoiMcpServer(
	options: McpServerOptions & {
		adapter: McpAdapter;
		onToolCall?: (
			input: ToolObservation,
		) => Effect.Effect<void, McpHostFailure>;
		runCallback?: McpHostRunner;
	},
): McpServer {
	return createMcpServer(options);
}

function createMcpServer(
	options: McpServerOptions & {
		adapter: McpAdapter;
		onToolCall?: (
			input: ToolObservation,
		) => Effect.Effect<void, McpHostFailure>;
		runCallback?: McpHostRunner;
	},
): McpServer {
	const runCallback = options.runCallback ?? runMcpHostEffect;
	const adapterLayer = Layer.succeed(McpAdapterService, options.adapter);
	const observer = options.onToolCall;
	const observe = (input: ToolObservation) =>
		observer
			? runObserverBounded(() => observer(input), observerTimeoutMs)
			: Effect.void;
	const toolProfile = options.toolProfile ?? "directory";
	const observerTimeoutMs =
		options.observerTimeoutMs ?? DEFAULT_OBSERVER_TIMEOUT_MS;
	const urlElicitation =
		toolProfile === "full" ? options.urlElicitation : undefined;
	const server = new McpServer(
		{
			name: "dynamoi",
			version: DYNAMOI_MCP_VERSION,
			websiteUrl: options.websiteUrl ?? "https://dynamoi.com",
		},
		{
			cacheHints: DYNAMOI_CACHE_HINTS,
			// Every request builds a fresh server, so lists never change mid-connection.
			capabilities: {
				extensions: DYNAMOI_SKILLS_CAPABILITY,
				resources: { listChanged: false },
				tools: { listChanged: false },
				...(toolProfile === "full" ? { prompts: { listChanged: false } } : {}),
			},
			instructions:
				toolProfile === "directory"
					? DYNAMOI_CHATGPT_APP_INSTRUCTIONS
					: DYNAMOI_MCP_INSTRUCTIONS,
			maxToolInputElements: 10000,
			...(urlElicitation
				? { requestState: { verify: urlElicitation.requestState.verify } }
				: {}),
		},
	);
	const oauthScopes = options.oauthScopes ?? DYNAMOI_BETTER_AUTH_MCP_SCOPES;
	const catalogCacheKey = `${toolProfile}\0${oauthScopes.join("\0")}`;
	const catalog = getCachedToolCatalog(
		toolProfile,
		oauthScopes,
		catalogCacheKey,
	);
	const entriesToRegister = selectToolEntriesToRegister(
		catalog,
		options.registeredToolNames,
	);
	for (const {
		annotations,
		def,
		dispatcher,
		meta,
		outputSchema,
		title,
	} of entriesToRegister) {
		const call = Effect.fn("Mcp.callTool")(function* (
			input: unknown,
			ctx: ServerContext,
		) {
			const denied = options.authorizeToolCall?.(def.name);
			if (denied) return denied;
			// Round 2 answers from sealed state without dispatching the tool.
			const resumed = urlElicitation
				? resumeUrlElicitation(def.name, ctx, urlElicitation)
				: undefined;
			if (resumed) return resumed;
			const adapter = yield* McpAdapterService;
			const startedAt = Date.now();
			return yield* Effect.gen(function* () {
				const envelope = yield* invokeMcpAdapter<WireEnvelope<unknown>, Error>(
					() => dispatcher(adapter, input, toolProfile),
				);
				const finalized = asValidatedTextResult({
					envelope,
					outputSchema:
						toolProfile === "full" ? outputSchema : def.outputSchema,
					toolName: def.name,
				});
				yield* observe({
					durationMs: Date.now() - startedAt,
					result: snapshotForObserver(finalized.structuredContent),
					toolName: def.name,
				});
				const elicited = urlElicitation
					? yield* requestUrlElicitation({
							ctx,
							finalized,
							options: urlElicitation,
							toolName: def.name,
						})
					: undefined;
				return elicited ?? finalized;
			}).pipe(
				Effect.tapCause((cause) =>
					Cause.hasInterruptsOnly(cause)
						? Effect.void
						: observe({
								durationMs: Date.now() - startedAt,
								error: snapshotForObserver(mcpHostCause(cause)),
								toolName: def.name,
							}),
				),
			);
		});
		server.registerTool(
			def.name,
			{
				_meta: meta,
				annotations,
				description: def.description,
				inputSchema: cachedMcpWireSchema(def.schema),
				outputSchema: cachedMcpWireSchema(outputSchema),
				title,
			},
			(input: unknown, ctx: ServerContext) =>
				runCallback(
					Effect.provide(call(input, ctx), adapterLayer),
					ctx.mcpReq.signal,
				),
		);
	}
	// OpenAI reads per-tool auth from a top-level `securitySchemes` field that
	// the SDK's generated list omits, so this server advertises the final tool
	// shape itself. Both eras and both response modes serve the same list.
	server.server.removeRequestHandler("tools/list");
	server.server.setRequestHandler("tools/list", () => {
		const cached = advertisedToolsCache.get(catalogCacheKey);
		if (cached) return { tools: [...cached] };
		const built: AdvertisedTool[] = catalog.entries.map(
			({ annotations, def, meta, outputSchema, title }) => ({
				_meta: meta,
				annotations,
				description: def.description,
				inputSchema: toAdvertisedJsonSchema(
					def.schema,
					"input",
				) as Tool["inputSchema"],
				name: def.name,
				outputSchema: toAdvertisedJsonSchema(
					outputSchema,
					"output",
				) as Tool["outputSchema"],
				securitySchemes: meta.securitySchemes,
				title,
			}),
		);
		if (advertisedToolsCache.size >= MAX_ADVERTISED_TOOLS_CACHE_ENTRIES) {
			advertisedToolsCache.clear();
		}
		advertisedToolsCache.set(catalogCacheKey, built);
		return { tools: [...built] };
	});
	server.registerResource(
		DYNAMOI_ABOUT_RESOURCE.name,
		DYNAMOI_ABOUT_RESOURCE.uri,
		{
			cacheHint: { cacheScope: "public", ttlMs: 60 * 60 * 1000 },
			description: DYNAMOI_ABOUT_RESOURCE.description,
			mimeType: DYNAMOI_ABOUT_RESOURCE.mimeType,
			title: DYNAMOI_ABOUT_RESOURCE.title,
		},
		(uri) => ({
			contents: [
				{
					mimeType: DYNAMOI_ABOUT_RESOURCE.mimeType,
					text:
						toolProfile === "directory"
							? DYNAMOI_ABOUT_DIRECTORY_MARKDOWN
							: DYNAMOI_ABOUT_MARKDOWN,
					uri: uri.href,
				},
			],
		}),
	);
	registerSmartLinkThemePreviewResource(server, options.uiDomain);
	registerWorkspaceResource(server, options.uiDomain);
	registerDynamoiEmbeddedSkills(server, toolProfile);
	if (toolProfile === "full") {
		registerDynamoiPrompts(server);
		registerDynamoiResources(server, options.adapter, runCallback);
	}
	return server;
}
