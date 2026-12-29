import type { CallToolResult, McpServer } from "@modelcontextprotocol/server";
import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Record from "effect/Record";
import * as Struct from "effect/Struct";
import type { DYNAMOI_MCP_TOOL_SCOPES } from "../auth/protected-resource.js";
import {
	type ContactSupportData,
	type DescriptiveEntitySchema,
	type DynamoiArtistListDescriptiveDataSchema,
	type DynamoiShopCheckoutData,
	type DynamoiShopOrdersData,
	type DynamoiShopQuoteData,
	type GetResumeFundingData,
	type GetYouTubeChannelDataData,
	getDynamoiAbout,
	type MediaModerationResponseSchema,
	type OpenAiFetchData,
	type OpenAiSearchData,
	type SendFeedbackData,
	type WireSchema,
} from "../schemas.js";
import type * as T from "../types.js";
import { buildAdvertisedToolOutputSchema } from "./create-server/descriptive-schemas.js";
import {
	buildInvalidToolOutputEnvelope,
	buildValidatedTextResult,
} from "./create-server/envelope-observer.js";
import { createConfiguredMcpServer } from "./create-server/server-setup.js";
import {
	resourceOperations,
	getCachedProfileToolDefinitions,
	MUTATING_TOOL_NAMES,
} from "./create-server/tool-catalog.js";
import type {
	McpHostFailure,
	McpHostRunner,
} from "./effect-boundary.entrypoint.js";
import { registerDynamoiResources } from "./resources";
import { sdkCall } from "./sdk.adapter.js";
import type { UrlElicitationOptions } from "./url-elicitation.js";

/**
 * `directory` is the review-safe catalog for agent-directory clients;
 * `full` is every tool.
 */
export type DynamoiMcpToolProfile = "full" | "directory";

type DynamoiToolName = Exclude<
	keyof typeof DYNAMOI_MCP_TOOL_SCOPES,
	"dynamoi_get_artist" | "dynamoi_get_smart_link_artist_settings"
>;
type DynamoiToolDefinition = {
	description: string;
	destructiveHint: boolean;
	idempotentHint?: boolean;
	name: DynamoiToolName;
	openWorldHint: boolean;
	profiles?: Readonly<Record<DynamoiMcpToolProfile, "advertised" | "excluded">>;
	outputSchema: WireSchema;
	readOnlyHint: boolean;
	schema: WireSchema;
	title: string;
};
type ToolObservation = {
	durationMs: number;
	error?: unknown;
	result?: unknown;
	toolName: string;
};
type ArtistAnalyticsDescriptive = {
	readonly artistId?: string | undefined;
	readonly artistName?: string | undefined;
	readonly dateRange?:
		{ readonly end: string; readonly start: string } | undefined;
	readonly summary?: string | undefined;
} & { readonly [x: string]: unknown };
type SmartLinkDescriptive = typeof DescriptiveEntitySchema.Type & {
	readonly artistId?: string | undefined;
	readonly artistName?: string | undefined;
	readonly nextActions?: string[] | undefined;
	readonly publishState?: string | undefined;
	readonly releaseTitle?: string | undefined;
	readonly theme?: string | undefined;
} & { readonly [x: string]: unknown };

/** Retained campaign receipts follow the frozen wire codec, whose partial message is optional. */
type WireEnvelope<V> =
	| Exclude<T.ResultEnvelope<V>, { status: "partial_success" }>
	| { status: "partial_success"; data: V; message?: string | undefined };
type R<V> = T.ResultEnvelope<V>;

export type Phase3Adapter = {
	shopAttachVideo(input: unknown): Promise<R<unknown>>;
	shopReplaceVideo(input: unknown): Promise<R<unknown>>;
	shopRebuyCustom(input: unknown): Promise<R<unknown>>;
	shopRebuyPresets(input: unknown): Promise<R<unknown>>;
	shopRebuyCheckout(input: unknown): Promise<R<unknown>>;
	shopPurchaseHistory(input: unknown): Promise<R<unknown>>;
	pauseShopPromotion(input: unknown): Promise<R<unknown>>;
	resumeShopPromotion(input: unknown): Promise<R<unknown>>;
	restartShopPromotion(input: unknown): Promise<R<unknown>>;
	about?(input: {
		toolProfile?: DynamoiMcpToolProfile | undefined;
	}): Promise<
		ReturnType<typeof getDynamoiAbout> | Extract<R<never>, { status: "error" }>
	>;
	previewSmartLink(input: unknown): Promise<R<unknown>>;
	checkSpotifyPopularity(input: unknown): Promise<R<unknown>>;
	auditYouTubeChannel(input: unknown): Promise<R<unknown>>;
	deleteAccount(input: unknown): Promise<R<object>>;
	getActionCenter(input: unknown): Promise<R<unknown>>;
	getTeam(input: unknown): Promise<R<unknown>>;
	getArtistBillingCountry(input: unknown): Promise<R<object>>;
	manageTeam(input: unknown): Promise<R<unknown>>;
	getAuditLog(input: unknown): Promise<R<unknown>>;
	claimReferralCode(input: unknown): Promise<R<unknown>>;
	getReferrals(input: unknown): Promise<R<unknown>>;
	getEarnings(input: unknown): Promise<R<unknown>>;
	updateAccountProfile(input: unknown): Promise<R<object>>;
	updateArtistAvatar(input: unknown): Promise<R<object>>;
	setArtistBillingCountry(input: unknown): Promise<R<object>>;
	openWorkspace(
		input: unknown,
	): Promise<R<import("./workspace/data.js").WorkspaceData>>;
	onboardArtist(input: unknown): Promise<R<object>>;
	applyForDistribution(input: unknown): Promise<R<T.ApplyForDistributionData>>;
	getCurrentUser(
		input: unknown,
	): Promise<R<T.GetCurrentUserData | T.GetCurrentUserSummaryData>>;
	prepareDistributionRelease(
		input: unknown,
	): Promise<R<Record<string, unknown>>>;
	getDistributionStatus(input: unknown): Promise<R<Record<string, unknown>>>;
	getDistributionApplication(
		input: unknown,
	): Promise<R<T.GetDistributionApplicationData>>;
	listArtists(
		input: unknown,
	): Promise<
		R<
			| T.ListArtistsData
			| T.ListArtistsSummaryData
			| typeof DynamoiArtistListDescriptiveDataSchema.Type
		>
	>;
	search(input: unknown): Promise<R<T.SearchData | T.SearchSummaryData>>;
	openAiSearch(input: unknown): Promise<R<OpenAiSearchData>>;
	openAiFetch(input: unknown): Promise<R<OpenAiFetchData>>;
	getArtist(
		input: unknown,
	): Promise<R<T.GetArtistData | T.GetArtistSummaryData>>;
	getArtistAnalytics(
		input: unknown,
	): Promise<
		R<
			| T.GetArtistAnalyticsJsonData
			| T.GetArtistAnalyticsSummaryData
			| ArtistAnalyticsDescriptive
		>
	>;
	getDynamoiScore(
		input: unknown,
	): Promise<R<import("../insights/dynamoi-score.js").DynamoiScore>>;
	getGrowthAudit(input: unknown): Promise<R<unknown>>;
	getPlaylistAnalytics(input: unknown): Promise<R<unknown>>;
	exportAudienceRows(input: unknown): Promise<R<unknown>>;
	getAudienceAnalytics(input: unknown): Promise<R<unknown>>;
	getMetaCampaignGroups(input: unknown): Promise<R<unknown>>;
	getCampaignManagement(input: unknown): Promise<R<unknown>>;
	listCampaignDrafts(input: unknown): Promise<R<unknown>>;
	listCampaigns(
		input: unknown,
	): Promise<R<T.ListCampaignsJsonData | T.ListCampaignsSummaryData>>;
	getCampaign(
		input: unknown,
	): Promise<R<T.GetCampaignData | T.GetCampaignSummaryData>>;
	addCampaignFunds(input: unknown): Promise<R<Record<string, unknown>>>;
	getResumeFunding(
		input: unknown,
	): Promise<R<GetResumeFundingData | { summary: string }>>;
	getBilling(input: unknown): Promise<
		R<
			| T.GetBillingData
			| T.GetBillingSummaryData
			| {
					contractVersion: number;
					revision: string;
					currency: string;
					canManageBilling: boolean;
					canLaunchCampaigns: boolean;
			  }
		>
	>;
	startMetaConnection(input: unknown): Promise<R<T.StartMetaConnectionData>>;
	getPlatformStatus(
		input: unknown,
	): Promise<R<T.GetPlatformStatusData | T.GetPlatformStatusSummaryData>>;
	startYoutubeChannelLink(
		input: unknown,
	): Promise<R<T.StartYoutubeChannelLinkData>>;
	listAvailableCountries(
		input: unknown,
	): Promise<
		R<T.ListAvailableCountriesData | T.ListAvailableCountriesSummaryData>
	>;
	getCampaignReadiness(
		input: unknown,
	): Promise<R<T.GetCampaignReadinessData | T.GetCampaignReadinessSummaryData>>;
	smartCampaignAdCopy(input: unknown): Promise<R<unknown>>;
	readCampaignDraftMedia(input: unknown): Promise<R<unknown>>;
	smartCampaignCreative(input: unknown): Promise<R<unknown>>;
	manageYoutubeDraft(input: unknown): Promise<R<unknown>>;
	updateCampaign(input: unknown): Promise<WireEnvelope<T.UpdateCampaignData>>;
	readMediaModeration(
		input: unknown,
	): Promise<R<(typeof MediaModerationResponseSchema)["Type"]>>;
	listMediaAssets(
		input: unknown,
	): Promise<R<T.ListMediaAssetsData | T.ListMediaAssetsSummaryData>>;
	launchCampaign(input: unknown): Promise<R<T.LaunchCampaignData>>;
	createSmartLinkFromSpotify(
		input: unknown,
	): Promise<R<T.CreateSmartLinkFromSpotifyData>>;
	createSmartLinksFromSpotifyArtist(
		input: unknown,
	): Promise<R<T.CreateSmartLinksFromSpotifyArtistData>>;
	previewSmartLinkThemes(input: unknown): Promise<R<unknown>>;
	listSmartLinks(
		input: unknown,
	): Promise<R<T.ListSmartLinksData | T.ListSmartLinksSummaryData>>;
	getSmartLink(
		input: unknown,
	): Promise<
		R<T.GetSmartLinkData | T.GetSmartLinkSummaryData | SmartLinkDescriptive>
	>;
	getSmartLinkArtistSettings(
		input: unknown,
	): Promise<R<T.SmartLinkSettingsData>>;
	getYouTubeChannelData(input: unknown): Promise<R<GetYouTubeChannelDataData>>;
	updateSmartLink(
		input: unknown,
	): Promise<R<T.UpdateSmartLinkData | T.UpdateSmartLinkArtistSettingsData>>;
	updateSmartLinkArtistHubSettings(
		input: unknown,
	): Promise<R<T.UpdateSmartLinkArtistSettingsData>>;
	smartLinkControls(input: unknown): Promise<R<unknown>>;
	updateSmartLinkReleaseSettings(
		input: unknown,
	): Promise<R<T.UpdateSmartLinkData>>;
	shopListOrders(input: unknown): Promise<R<DynamoiShopOrdersData>>;
	shopGetQuote(input: unknown): Promise<R<DynamoiShopQuoteData>>;
	shopCreateCheckout(input: unknown): Promise<R<DynamoiShopCheckoutData>>;
	contactSupport(input: unknown): Promise<R<ContactSupportData>>;
	sendFeedback(input: unknown): Promise<R<SendFeedbackData>>;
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

/** One method per authenticated binding. Resource reads use the same guards as tools. */
export const DYNAMOI_ADAPTER_OPERATIONS = Object.freeze({
	about: "dynamoi_about",
	auditYouTubeChannel: "dynamoi_audit_youtube_channel",
	previewSmartLink: "dynamoi_preview_smart_link",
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
	getArtist: resourceOperations.getArtist.name,
	getArtistAnalytics: "dynamoi_get_artist_analytics",
	getArtistBillingCountry: "dynamoi_get_artist_billing_country",
	exportAudienceRows: "dynamoi_export_audience_rows",
	getAudienceAnalytics: "dynamoi_get_audience_analytics",
	getAuditLog: "dynamoi_get_audit_log",
	getBilling: "dynamoi_get_billing",
	getCampaign: resourceOperations.getCampaign.name,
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
	getSmartLink: resourceOperations.getSmartLink.name,
	getSmartLinkArtistSettings:
		resourceOperations.getSmartLinkArtistSettings.name,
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
	updateArtistAvatar: "dynamoi_update_artist_avatar",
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

type DynamoiToolDispatcher = (
	adapter: McpAdapter,
	input: unknown,
	toolProfile?: DynamoiMcpToolProfile,
) =>
	Promise<WireEnvelope<unknown>> | Effect.Effect<WireEnvelope<unknown>, Error>;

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

export function getDynamoiOperationDefinition(
	toolProfile: DynamoiMcpToolProfile,
	name: string,
): { outputSchema: WireSchema } | undefined {
	const tool = getCachedProfileToolDefinitions(toolProfile).find(
		(tool) => tool.name === name,
	);
	if (tool || toolProfile !== "full") return tool;
	const resource = Object.values(resourceOperations).find(
		(resource) => resource.name === name,
	);
	return resource && "outputSchema" in resource ? resource : undefined;
}

export function getAdvertisedToolOutputSchema(options: {
	canonical: WireSchema;
	toolName: string;
	toolProfile: DynamoiMcpToolProfile;
}): WireSchema {
	return buildAdvertisedToolOutputSchema(options);
}

export function getDynamoiToolDefinitions(options?: {
	toolProfile?: DynamoiMcpToolProfile;
}): DynamoiToolDefinition[] {
	return [
		...getCachedProfileToolDefinitions(options?.toolProfile ?? "directory"),
	] as DynamoiToolDefinition[];
}

export function invalidToolOutputEnvelope(toolName: string): R<never> {
	return buildInvalidToolOutputEnvelope(toolName);
}

export function asValidatedTextResult(options: {
	envelope: unknown;
	outputSchema: WireSchema;
	toolName: string;
}) {
	return buildValidatedTextResult(options, MUTATING_TOOL_NAMES);
}

type McpServerOptions = {
	authorizeToolCall?:
		((toolName: string) => CallToolResult | undefined) | undefined;
	observerTimeoutMs?: number | undefined;
	oauthScopes?: readonly string[] | undefined;
	registeredToolNames?: readonly string[] | undefined;
	urlElicitation?: UrlElicitationOptions | undefined;
	toolProfile?: DynamoiMcpToolProfile | undefined;
	uiDomain?: string | undefined;
	websiteUrl?: string | undefined;
};

export function createDynamoiMcpServer(
	options: McpServerOptions & {
		adapter: Phase3Adapter;
		onToolCall?: ((input: ToolObservation) => Promise<void> | void) | undefined;
	},
): McpServer {
	const { onToolCall: observe, ...serverOptions } = options;
	return createConfiguredMcpServer(
		{
			...serverOptions,
			...(observe
				? {
						onToolCall: (input) =>
							sdkCall(() => Promise.resolve(observe(input))),
					}
				: {}),
		},
		McpAdapterService,
		DYNAMOI_TOOL_DISPATCHERS,
		registerDynamoiResources,
	);
}

export function createNativeDynamoiMcpServer(
	options: McpServerOptions & {
		adapter: McpAdapter;
		onToolCall?:
			| ((input: ToolObservation) => Effect.Effect<void, McpHostFailure>)
			| undefined;
		runCallback?: McpHostRunner | undefined;
	},
): McpServer {
	const { runCallback: hostRunner, ...rest } = options;
	return createConfiguredMcpServer(
		{ ...rest, hostRunner },
		McpAdapterService,
		DYNAMOI_TOOL_DISPATCHERS,
		registerDynamoiResources,
	);
}
