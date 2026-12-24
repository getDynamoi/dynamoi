// @generated from shared public contracts. Do not edit.
import type { WireOutput } from "./wire-schema.js";
import type {
	MediaAssetModerationOutputSchema,
	ProposalReadinessOutputSchema,
	GetResumeFundingData,
	CampaignBudgetPreviewDataSchema,
} from "./server/output-schemas.js";
import type { BulkSmartLinkMcpResponse } from "./smart-link/intake-native.js";

/** The frozen campaign replay codec also accepts historical partial receipts without a message.
 * Limit that compatibility shape to the complete campaign result union; ordinary
 * generic envelopes and individual result builders retain their required message. */
type RetainedCampaignPartial<T> = 0 extends 1 & T
	? never
	: [T] extends [UpdateCampaignData]
		? [UpdateCampaignData] extends [T]
			? { status: "partial_success"; data: T; message?: string | undefined }
			: never
		: never;

export type ResultEnvelope<T> =
	| { status: "success"; data: T }
	| { status: "partial_success"; data: T; message: string }
	| RetainedCampaignPartial<T>
	| {
			status: "error";
			reason?: "member_changed" | "invitation_changed";
			recovery?: import("./server/output-schemas.js").SmartCampaignLaunchProjection["recovery"];
			validationCode?: string | undefined;
			validationStage?: string | undefined;
			message: string;
			kind?: "validation" | "business" | "platform" | "unknown";
			code?: ResultErrorCode;
			retryable?: boolean;
			retryAfterSeconds?: number;
			field?: string;
			prerequisite?: string;
			nextAction?: ResultNextAction;
			draftId?: string;
			failureStage?: string;
			screeningResult?: string;
	  };

/** Stable, safe error identifiers that let clients choose bounded recovery. */
export type ResultErrorCode =
	| "ACCOUNT_READ_ONLY"
	| "INVALID_SPOTIFY_SOURCE"
	| "CAPABILITY_REQUIRED"
	| "INSUFFICIENT_SCOPE"
	| "TENANT_ACCESS_DENIED"
	| "STATE_CONFLICT"
	| "QUOTE_CHANGED"
	| "RATE_LIMITED"
	| "OUTPUT_INVALID"
	| "UNKNOWN_EFFECT";

/** A server suggestion only; callers must still enforce permission and intent. */
export type ResultNextAction = {
	kind: "provide_input" | "read_status" | "reconnect" | "handoff";
	field?: string;
	reason?: string;
};

export type DistributionRequirementKey =
	| "spotify_connection"
	| "spotify_followers"
	| "monthly_listeners"
	| "artist_control_proof"
	| "meta_identity"
	| "youtube_identity";

/** @public Shared with the standalone SDK projection. */
export type GetDistributionApplicationData = {
	artistId: string;
	artistName: string;
	application: {
		status: string;
		statusLabel: string;
		submittedAt: string;
		resubmittable: boolean;
	} | null;
	eligibility:
		| "application_submitted"
		| "below_threshold"
		| "eligible"
		| "metrics_unavailable";
	requirements: Array<{
		key: DistributionRequirementKey;
		met: boolean;
		currentValue?: number | null;
		minimumValue?: number;
		observedAt?: string | null;
		description: string;
		nextAction?: string;
	}>;
	metRequirementCount: number;
	totalRequirementCount: 4;
	allRequirementsMet: boolean;
	supportedCountryCodes: string[];
	additionalSubmissionFields: string[];
	nextActions: string[];
	summary: string;
	warnings: string[];
};

/** @public Shared with the standalone SDK projection. */
export type ApplyForDistributionData = {
	artistId: string;
	artistName: string;
	alreadySubmitted: boolean;
	status: string;
	submittedAt: string;
	reviewCode: "manual_identity_review_required" | null;
	summary: string;
	nextActions: string[];
	warnings: string[];
};

export type MoneyDisplay = {
	/**
	 * Major-unit amount in `currency` (minor units divided by 10^minorDigits,
	 * e.g. 1234 minor units → 12.34 for 2-digit currencies, 1234 for JPY).
	 */
	amount: number;
	/**
	 * Major-unit USD amount. Present only when `currency` is "USD"; kept for
	 * backward compatibility — new consumers should use `amount` + `currency`.
	 */
	amountUsd?: number;
	/** Account billing currency (ISO 4217, uppercase). */
	currency: string;
	formatted: string;
};

export type AccessRole = "admin" | "editor" | "viewer";
export type ArtistTier = "none" | "starter" | "plus";
export type BillingStatus =
	"ACTIVE" | "SUSPENDED" | "INACTIVE" | "NEVER_SUBSCRIBED";

export type CampaignType = "SMART_CAMPAIGN" | "YOUTUBE";
export type CampaignDisplayStatus =
	| "AWAITING_SMART_LINK"
	| "CONTENT_VALIDATION"
	| "DEPLOYING"
	| "READY_FOR_REVIEW"
	| "ACTIVE"
	| "PAUSED"
	| "SUBSCRIPTION_PAUSED"
	| "ARCHIVED"
	| "FAILED"
	| "ENDED";

/** @public Shared with the standalone SDK projection. */
export type ListArtistsData = {
	artists: Array<{
		id: string;
		name: string;
		organizationName?: string;
		tier: ArtistTier;
		billingStatus: BillingStatus;
		activeCampaignCount: number;
		role: AccessRole;
	}>;
	nextCursor?: string;
};

/** @public Shared with the standalone SDK projection. */
export type ListArtistsSummaryData = {
	summary: string;
	totalCount: number;
	nextCursor?: string;
};

export type SearchResultType = "artist" | "campaign" | "smartlink";
/** @public Shared with the standalone SDK projection. */
export type SearchData = {
	results: Array<{
		type: SearchResultType;
		id: string;
		name: string;
		status?: string;
		artistName?: string;
		publicUrl?: string;
		resultReason?: string;
	}>;
	nextCursor?: string;
};

/** @public Shared with the standalone SDK projection. */
export type SearchSummaryData = {
	summary: string;
	totalCount: number;
	nextCursor?: string;
};

// OpenAiSearchData / OpenAiFetchData live in server/openai-tools.ts
// (re-exported through the package entrypoint).

export type GetCurrentUserArtistSummary = {
	id: string;
	name: string;
	slug: string | null;
	hasConnectedMeta: boolean;
	hasConnectedSpotify: boolean;
	hasConnectedYoutube: boolean;
	artistHasActiveCampaigns: boolean;
	smartLinkCount: number;
};

export type GetCurrentUserState = {
	hasAnyArtist: boolean;
	hasAnyConnectedMeta: boolean;
	hasAnyConnectedSpotify: boolean;
	hasAnyConnectedYoutube: boolean;
	hasAnySmartLink: boolean;
	hasAnyActiveCampaign: boolean;
	isFirstSession: boolean;
};
/** @public Shared with the standalone SDK projection. */
export type GetCurrentUserData = {
	user: {
		name?: string;
	};
	organizationCount: number;
	artistCount: number;
	artists: {
		count: number;
		summaries: GetCurrentUserArtistSummary[];
	};
	state: GetCurrentUserState;
	recommendedNextActions: string[];
	hints: string[];
};

export type SmartLinkClaimStatus =
	| "auto_approved"
	| "pending_ops_review"
	| "verification_deferred"
	| "approved_by_ops"
	| "rejected";
export type SmartLinkPublishState = "published" | "unpublished";
export type SmartLinkTakedownStatus = "none" | "active" | "resolved";
export type SmartLinkRenderState =
	"queued" | "rendering" | "rendered" | "failed";
export type SmartLinkTheme = "classic" | "brutalist" | "aurora" | "cinematic";

export type SmartLinkSummary = {
	id: string;
	artistId: string;
	artistName: string;
	artistHubUrl: string;
	releaseTitle: string;
	releaseType: string;
	releaseSlug: string;
	spotifyUrl: string | null;
	publicUrl: string;
	localizedPublicUrls?: string[];
	isPublic: boolean;
	claimStatus: SmartLinkClaimStatus;
	publishState: SmartLinkPublishState;
	takedownStatus: SmartLinkTakedownStatus;
	renderState: SmartLinkRenderState;
	theme: SmartLinkTheme;
	createdAt: string;
	updatedAt: string;
	version?: string;
};

/**
 * Full-profile readback of the Artist Hub fields the hub settings tool writes.
 * Never present in the directory profile.
 */
export type SmartLinkArtistHubReadback = {
	version?: string | undefined;
	hubDescription: string | null;
	profileLinks: Array<{
		isHidden: boolean;
		label: string;
		service: string;
		url: string | null;
	}>;
	servicePriority: string[];
	servicePriorityMode: "country" | "fixed";
};

/**
 * Full-profile readback of the release fields the release settings tool
 * writes. Never present in the directory profile.
 */
export type SmartLinkReleaseSettingsReadback = {
	customDescription: string | null;
	services: Array<{
		effectiveUrl: string | null;
		hidden: boolean;
		label: string;
		overrideUrl: string | null;
		service: string;
	}>;
	youtubeUrl: string | null;
};

export type SmartLinkSettingsData = {
	artistHub?: SmartLinkArtistHubReadback;
	artistId: string;
	artistName: string;
	isEnabled: boolean;
	defaultTheme: SmartLinkTheme;
	pixels: {
		metaPixelId: string | null;
		tiktokPixelId: string | null;
		googleAdsConversionId: string | null;
		googleAdsConversionLabel?: string | null | undefined;
		googleAdsPageViewConversionLabel?: string | null | undefined;
		ga4MeasurementId?: string | null | undefined;
		snapPixelId?: string | null | undefined;
		xPixelId?: string | null | undefined;
		xConversionEventId?: string | null | undefined;
		spotifyPixelId?: string | null | undefined;
		redditPixelId?: string | null | undefined;
		googleAdsSaveConversionLabel?: string | null | undefined;
		xSaveEventId?: string | null | undefined;
	};
	availableThemes: SmartLinkTheme[];
	summary?: string;
	warnings?: string[];
};

/** @public Shared with the standalone SDK projection. */
export type ListSmartLinksData = {
	smartLinks: SmartLinkSummary[];
	nextCursor?: string;
};

/** @public Shared with the standalone SDK projection. */
export type ListSmartLinksSummaryData = {
	summary: string;
	totalCount: number;
	nextCursor?: string;
};

export type GetSmartLinkData = SmartLinkSummary & {
	customDescription: string | null;
	releaseSettings?: SmartLinkReleaseSettingsReadback;
	originalSpotifyUrl: string | null;
	nextActions: string[];
	summary: string;
	warnings?: string[];
	actionRequired?: string[];
};

/** @public Shared with the standalone SDK projection. */
export type GetSmartLinkSummaryData = {
	version?: string;
	summary: string;
	warnings?: string[];
	actionRequired?: string[];
};

export type SmartLinkAnalyticsTotals = {
	audienceSaveFallback?: {
		records: number;
		identifiedUsers: number;
		unidentifiedRecords: number;
	};
	anonymousVisits: number;
	streamingServiceClicks: number | null;
	streamingServiceClickUsers: number | null;
	uniqueVisitors: number;
	youtubeVideoPlays: number;
	youtubeVideoPlayUsers: number;
	saveFollowEvents: number;
	saveFollowUsers: number;
};

export type GetSmartLinkAnalyticsData = {
	includesCurrentUtcDay?: boolean;
	countsAvailability?: "available" | "incomplete";
	playLinkId: string;
	artistId: string;
	releaseTitle: string;
	dateRange: { start: string; end: string };
	totals: SmartLinkAnalyticsTotals;
	daily?: Array<
		SmartLinkAnalyticsTotals & {
			date: string;
			serviceClickEvidence: "available" | "partial" | "unavailable";
		}
	>;
	serviceClickEvidence: "available" | "partial" | "unavailable";
	serviceClickCoverage: { fromDate: string; throughDate: string } | null;
	lastUpdatedAtIso: string | null;
	uniqueMetricAggregation: "sum_daily_per_link_uniques";
	breakdowns?: {
		serviceClicks?: Record<string, number>;
		countryViews?: Record<string, number>;
		countryClicks?: Record<string, number>;
		referrerViews?: Record<string, number>;
		referrerClicks?: Record<string, number>;
		utmViews?: Record<string, number>;
		utmClicks?: Record<string, number>;
		deviceViews?: Record<string, number>;
		deviceClicks?: Record<string, number>;
		localeViews?: Record<string, number>;
		localeClicks?: Record<string, number>;
		themeViews?: Record<string, number>;
		themeClicks?: Record<string, number>;
	};
	warnings?: string[];
};

export type ArtistSmartLinkAnalyticsData = Omit<
	GetSmartLinkAnalyticsData,
	"artistId" | "playLinkId" | "releaseTitle" | "breakdowns"
> & {
	topLinks: {
		playLinkId: string;
		releaseTitle: string;
		serviceClickEvidence: "available" | "partial" | "unavailable";
		totals: SmartLinkAnalyticsTotals;
	}[];
	reportedLinkCount: number;
};

/** @public Shared with the standalone SDK projection. */
export type GetSmartLinkAnalyticsSummaryData = {
	summary: string;
	warnings?: string[];
};

/** @public Shared with the standalone SDK projection. */
export type CreateSmartLinkFromSpotifyData = GetSmartLinkData & {
	outcome: "created" | "existing";
	workflowWarning: string | null;
};

/** @public Shared with the standalone SDK projection. */
export type CreateSmartLinksFromSpotifyArtistData = BulkSmartLinkMcpResponse;

/** @public Shared with the standalone SDK projection. */
export type UpdateSmartLinkData = GetSmartLinkData & {
	renderWarning: string | null;
};

/** @public Shared with the standalone SDK projection. */
export type UpdateSmartLinkArtistSettingsData = SmartLinkSettingsData & {
	renderQueuedCount: number;
	renderWarning: string | null;
};

/** @public Shared with the standalone SDK projection. */
export type GetCurrentUserSummaryData = {
	summary: string;
	organizationCount: number;
	artistCount: number;
	recommendedNextActions: string[];
};

/** @public Shared with the standalone SDK projection. */
export type GetArtistData = {
	id: string;
	name: string;
	slug: string;
	tier: ArtistTier;
	billingStatus: BillingStatus;
	connections: {
		spotify: { connected: boolean; artistName?: string };
		meta: { connected: boolean; status?: string };
		youtube: { connected: boolean; channelName?: string };
	};
	onboarding: {
		smartCampaign: {
			isReady: boolean;
			missingRequirements: string[];
			nextAction?: string;
		};
		youtube: {
			isReady: boolean;
			missingRequirements: string[];
			nextAction?: string;
		};
	};
	organization?: { id: string; name: string };
	warnings?: string[];
	actionRequired?: string[];
};

/** @public Shared with the standalone SDK projection. */
export type GetArtistSummaryData = {
	summary: string;
	warnings?: string[];
	actionRequired?: string[];
};

/** @public Shared with the standalone SDK projection. */
export type ListCampaignsJsonData = {
	campaigns: Array<{
		id: string;
		contentTitle: string;
		campaignType: CampaignType;
		status: CampaignDisplayStatus;
		budget: MoneyDisplay;
		budgetType: "DAILY" | "TOTAL";
		platforms: string[];
		createdAt: string;
		/** Last day ads run (Pacific time). */
		endDate?: string;
		endDateLabel?: string;
		/** Why the status needs attention, when the status alone does not say. */
		statusReason?: string;
	}>;
	nextCursor?: string;
};

/** @public Shared with the standalone SDK projection. */
export type ListCampaignsSummaryData = {
	summary: string;
	totalCount: number;
	nextCursor?: string;
};

/** @public Shared with the standalone SDK projection. */
export type GetCampaignData = {
	summary: string;
	id: string;
	contentTitle: string;
	contentType: "TRACK" | "ALBUM" | "PLAYLIST" | "VIDEO";
	campaignType: CampaignType;
	status: CampaignDisplayStatus;
	budget: MoneyDisplay;
	budgetType: "DAILY" | "TOTAL";
	locationTargets:
		| { mode: "GLOBAL" }
		| {
				mode: "COUNTRIES";
				countryCount: number;
				countries?: Array<{ code: string; name: string }>;
		  };
	platforms: Array<{
		name: "META" | "GOOGLE";
		status: string;
		budgetAllocation: MoneyDisplay;
	}>;
	createdAt: string;
	updatedAt: string;
	/** Last day ads run (Pacific time). */
	endDate?: string;
	endDateLabel?: string;
	artistId: string;
	artistName: string;
	smartLinkUrl?: string;
	blockedReason?: string;
	nextAction?: string;
	warnings?: string[];
	actionRequired?: string[];
};

/** @public Shared with the standalone SDK projection. */
export type GetCampaignSummaryData = {
	summary: string;
	warnings?: string[];
	actionRequired?: string[];
};

/**
 * Attribution definition for Meta-attributed Spotify Smart Campaign saves, save
 * rate (% of Meta link clicks), and cost per save. Present only when eligible
 * Meta-linked Spotify Smart Campaigns are in scope.
 * @public Shared with the standalone SDK projection.
 */
export type MetaSavesAttribution = {
	platform: "META";
	savesDefinition: string;
	saveRateDefinition: string;
	costPerSaveDefinition: string;
};

/** @public Shared with the standalone SDK projection. */
export type GetCampaignAnalyticsJsonData = {
	/** Count-read completeness; sample identifies the existing demo reader. Independent of spend/status notes. */
	countsAvailability?: "available" | "incomplete" | "sample" | "not_linked";
	/**
	 * Eligible Spotify Smart Campaigns only: attribution definition for
	 * Meta-attributed saves, save rate (% of Meta link clicks), and cost per save.
	 */
	metaSavesAttribution?: MetaSavesAttribution;
	/**
	 * YouTube campaigns only, and only when the ad network reported it. Organic
	 * views directly attributed: follow-on views the ad account credits to the
	 * campaign by click date (provisional for two days). The field name predates
	 * that definition and is kept for compatibility. Whether the credit includes
	 * the first watch after the click is unconfirmed. `daily` appears with DAILY
	 * granularity.
	 */
	adNetworkReportedContinuedViews?: {
		daily?: Array<{ date: string; views: number }>;
		note: string;
		total: number;
	};
	/**
	 * YouTube campaigns only: present, as "pending", when organic views directly
	 * attributed and subscribers are not available yet. They are withheld rather
	 * than reported as zero, so an absent figure with this marker is not zero.
	 */
	directCreditAvailability?: { note: string; status: "pending" };
	/**
	 * YouTube campaigns only: subscriptions the ad account credits to the
	 * campaign (all_conversions by click date, provisional for two days).
	 */
	subscribersDirectlyAttributed?: { note: string; total: number };
	/**
	 * YouTube campaigns only: viewers who clicked the ad through to the YouTube
	 * watch page (Google Ads clicks). Not interactions and not TrueView views.
	 */
	viewsThroughAd?: { note: string; total: number };
	campaignId: string;
	contentTitle: string;
	status: CampaignDisplayStatus;
	dateRange: { start: string; end: string };
	totals: {
		impressions: number;
		clicks: number;
		/**
		 * Summed spend in the artist's currency. `null` when today's exchange
		 * rate is unavailable or when spend is not reported for this campaign
		 * (a warning says so); counts stay, and CPC and CPM are then `null` too.
		 */
		spend: MoneyDisplay | null;
		cpc: MoneyDisplay | null;
		cpm: MoneyDisplay | null;
		ctr: number | null;
		/** Meta-attributed saves for eligible Spotify Smart Campaigns; `null` when unsupported or unavailable. */
		saves?: number | null;
		/** Meta-attributed saves as a percentage of Meta link clicks; `null` when unsupported, unavailable, or 0 Meta link clicks. */
		saveRate?: number | null;
		/** Meta spend in the artist's currency divided by Meta-attributed saves; `null` when unsupported, unavailable, or 0 saves. */
		costPerSave?: MoneyDisplay | null;
	};
	byPlatform?: Array<{
		platform: "META" | "GOOGLE";
		impressions: number;
		clicks: number;
		/** `null` when today's exchange rate is unavailable or spend is not reported. */
		spend: MoneyDisplay | null;
		saves?: number | null;
		saveRate?: number | null;
		costPerSave?: MoneyDisplay | null;
		daily?: Array<{
			date: string;
			impressions: number;
			clicks: number;
			/** `null` when today's exchange rate is unavailable or spend is not reported. */
			spend: MoneyDisplay | null;
			saves?: number | null;
			saveRate?: number | null;
			costPerSave?: MoneyDisplay | null;
		}>;
	}>;
	daily?: Array<{
		date: string;
		impressions: number;
		clicks: number;
		spend: MoneyDisplay | null;
		saves?: number | null;
		saveRate?: number | null;
		costPerSave?: MoneyDisplay | null;
	}>;
	warnings?: string[];
};

/** @public Shared with the standalone SDK projection. */
export type GetCampaignAnalyticsSummaryData = {
	summary: string;
	warnings?: string[];
};

/** @public Shared with the standalone SDK projection. */
export type GetArtistAnalyticsJsonData = {
	/** Full profile only; canonical artist-wide link aggregate, distinct from campaigns. */
	smartLinks?: ArtistSmartLinkAnalyticsData;
	/** Count-read completeness; sample identifies the existing demo reader. */
	countsAvailability?: "available" | "incomplete" | "sample" | "not_linked";
	/**
	 * Present when the artist has eligible Meta-linked Spotify Smart Campaigns:
	 * attribution definition for Meta-attributed saves, save rate (% of Meta link
	 * clicks), and cost per save (excludes YouTube).
	 */
	metaSavesAttribution?: MetaSavesAttribution;
	artistId: string;
	campaignCount: number;
	dateRange: { start: string; end: string };
	totals: {
		impressions: number;
		clicks: number;
		/**
		 * In the artist's currency; `null` when today's exchange rate is unavailable
		 * or when spend is not reported for the selection (a warning says so).
		 */
		spend: MoneyDisplay | null;
		cpc: MoneyDisplay | null;
		cpm: MoneyDisplay | null;
		ctr: number | null;
		/** Meta-attributed saves across eligible Spotify Smart Campaigns; `null` when unsupported or unavailable. */
		saves?: number | null;
		/** Meta-attributed saves as a percentage of Meta link clicks (excludes YouTube clicks); `null` when unsupported, unavailable, or 0 Meta link clicks. */
		saveRate?: number | null;
		/** Meta spend in the artist's currency divided by Meta-attributed saves (excludes YouTube spend); `null` when unsupported, unavailable, or 0 saves. */
		costPerSave?: MoneyDisplay | null;
	};
	byPlatform?: Array<{
		platform: "META" | "GOOGLE";
		impressions: number;
		clicks: number;
		spend: MoneyDisplay | null;
		saves?: number | null;
		saveRate?: number | null;
		costPerSave?: MoneyDisplay | null;
		daily?: Array<{
			date: string;
			impressions: number;
			clicks: number;
			spend: MoneyDisplay | null;
			saves?: number | null;
			saveRate?: number | null;
			costPerSave?: MoneyDisplay | null;
		}>;
	}>;
	daily?: Array<{
		date: string;
		impressions: number;
		clicks: number;
		spend: MoneyDisplay | null;
		saves?: number | null;
		saveRate?: number | null;
		costPerSave?: MoneyDisplay | null;
	}>;
	strongestCampaign?: {
		campaignId: string;
		contentTitle: string;
		status: string;
		impressions: number;
		clicks: number;
		spend: MoneyDisplay;
	};
	warnings?: string[];
};

/** @public Shared with the standalone SDK projection. */
export type GetArtistAnalyticsSummaryData = {
	smartLinks?: ArtistSmartLinkAnalyticsData;
	/** Count-read completeness; sample identifies the existing demo reader. */
	countsAvailability?: "available" | "incomplete" | "sample" | "not_linked";
	summary: string;
	campaignCount?: number;
	dateRange?: { start: string; end: string };
	hasDailyBreakdown?: boolean;
	strongestCampaign?: {
		campaignId: string;
		contentTitle: string;
		status: string;
		impressions: number;
		clicks: number;
		spend: MoneyDisplay;
	};
	warnings?: string[];
};

/** @public Shared with the standalone SDK projection. */
export type GetBillingData = {
	/** Safe shared payment display; null means unavailable, absent on older servers. */
	paymentMethod?: {
		accountType: string | null;
		bankName: string | null;
		brand: string | null;
		expMonth: number | null;
		expYear: number | null;
		last4: string | null;
		type: string | null;
	} | null;
	/** Canonical paid plan evidence; absent on older servers. */
	plan?:
		| { state: "NONE" }
		| {
				state: "ACTIVE";
				provider: "APP_STORE" | "GOOGLE_PLAY" | "STRIPE";
				tier: "starter" | "plus";
				paidThroughAt: string | null;
				renewsAt: string | null;
				cancellation:
					| { state: "NONE" }
					| {
							state: "SCHEDULED";
							cancelAtUTC: string;
							cancelAtPeriodEnd: boolean | null;
							cancellationReason: string | null;
					  }
					| {
							state: "CANCELED";
							canceledAtUTC: string | null;
							cancellationReason: string | null;
					  };
		  };
	tier: ArtistTier;
	billingStatus: BillingStatus;
	creditBalance: MoneyDisplay | null;
	recentUsage?: {
		period: string;
		totalSpend: MoneyDisplay;
		campaignCount: number;
	};
	/**
	 * Account commercial currency (ISO 4217, uppercase). Present only for
	 * non-USD accounts; absent means USD.
	 */
	currency?: string;
	/**
	 * Amounts that have no source in the account currency yet. They are
	 * reported as null rather than relabeled from another currency.
	 */
	moneyUnavailable?: {
		currency: string;
		fields: "creditBalance"[];
		reason: "no_source_in_account_currency";
	};
	warnings?: string[];
	actionRequired?: string[];
};

/** @public Shared with the standalone SDK projection. */
export type GetBillingSummaryData = {
	summary: string;
	warnings?: string[];
	actionRequired?: string[];
};

/** @public Shared with the standalone SDK projection. */
export type GetPlatformStatusData = {
	platforms: {
		spotify: { connected: boolean; artistName?: string; artistUrl?: string };
		meta: {
			connected: boolean;
			status:
				| "not_connected"
				| "oauth_complete"
				| "selection_pending"
				| "partnership_pending"
				| "partnership_active";
			pageName?: string;
			tokenExpiresAt?: string;
			isTokenExpired?: boolean;
		};
		youtube: { connected: boolean; channelName?: string; channelUrl?: string };
	};
	onboardingComplete: boolean;
	missingForSmartCampaign: string[];
	missingForYouTube: string[];
	warnings?: string[];
	actionRequired?: string[];
};

/** @public Shared with the standalone SDK projection. */
export type GetPlatformStatusSummaryData = {
	summary: string;
	warnings?: string[];
	actionRequired?: string[];
};

/** @public Shared with the standalone SDK projection. */
export type StartYoutubeChannelLinkData = {
	artistId: string;
	artistName: string;
	purpose: "advertising" | "distribution_identity";
	onboardingAttemptId: string;
	authorizationUrl: string;
	expiresAt: string;
	completionCheck:
		| {
				pollTools: string[];
				onboardingFlow: "youtube";
				connectedFlag: "platforms.youtube.connected";
				readyValue: true;
		  }
		| {
				pollTools: string[];
				requirementKey: "youtube_identity";
				readyValue: true;
		  };
	nextActions: string[];
	summary: string;
	warnings?: string[];
	actionRequired?: string[];
};

/** @public Shared with the standalone SDK projection. */
export type StartMetaConnectionData = {
	artistId: string;
	artistName: string;
	purpose: "advertising" | "distribution_identity";
	onboardingAttemptId: string | null;
	status:
		| "authorization_url"
		| "already_connected"
		| "billing_check_unavailable"
		| "billing_required";
	authorizationUrl: string | null;
	expiresAt: string | null;
	completionCheck:
		| {
				pollTools: string[];
				onboardingFlow: "meta";
				connectedFlag: "platforms.meta.connected";
				statusField: "platforms.meta.status";
				readyStatuses: Array<
					"oauth_complete" | "partnership_pending" | "partnership_active"
				>;
		  }
		| {
				pollTools: string[];
				requirementKey: "meta_identity";
				readyValue: true;
		  };
	nextActions: string[];
	summary: string;
	warnings?: string[];
	actionRequired?: string[];
};

export type PauseResumePlatformResult = {
	platform: "META" | "GOOGLE";
	success: boolean;
	message?: string;
};

export type PauseResumeCampaignData = {
	id: string;
	contentTitle: string;
	newStatus: "PAUSED" | "ACTIVE";
	platformResults: PauseResumePlatformResult[];
	warnings?: string[];
	actionRequired?: string[];
};

export type UpdateBudgetData = {
	id: string;
	contentTitle: string;
	previousBudget: MoneyDisplay;
	newBudget: MoneyDisplay;
	budgetType: "DAILY" | "TOTAL";
	endDate?: string | undefined;
	warnings?: string[] | undefined;
	actionRequired?: string[] | undefined;
};

export type CampaignStatusPreviewData = {
	phase: "preview";
	preview: {
		action: "pause" | "resume" | "archive" | "unarchive";
		campaignId: string;
		artistId: string;
		contentTitle: string;
		currentStatus: string;
		expected: {
			expectedUpdatedAt: string;
			expectedCurrentStatus: string;
			expectedFundingHash?: string;
		};
		funding: GetResumeFundingData | null;
	};
};

export type CampaignBudgetPreviewData = WireOutput<
	typeof CampaignBudgetPreviewDataSchema
>;

export type UpdateCampaignData =
	| CampaignBudgetPreviewData
	| CampaignStatusPreviewData
	| PauseResumeCampaignData
	| UpdateBudgetData
	| {
			id: string;
			contentTitle: string;
			didChange: boolean;
			endDate: string | null;
			previousEndDate: string | null;
	  }
	| {
			campaignId: string;
			mode: "GLOBAL" | "COUNTRIES";
			locationTargets: Array<{ code: string; name: string }>;
	  }
	| {
			id: string;
			contentTitle: string;
			campaignId: string;
			strategy: string;
			inventoryConfig: string;
	  }
	| {
			id: string;
			contentTitle: string;
			newStatus: "ARCHIVED";
			warnings: string[];
	  }
	| {
			campaignId: string;
			optimizeForOrganicViews: boolean;
			optimizeForSubscribers: boolean;
	  };

export type MediaAssetSummary = {
	moderation?: WireOutput<typeof MediaAssetModerationOutputSchema>;
	thumbnailUrl?: string;
	id: string;
	url?: string;
	urlExpiresAt?: string;
	fileType: string;
	fileName?: string;
	width?: number;
	height?: number;
	aspectRatio?: string;
	createdAt: string;
};

/** @public Shared with the standalone SDK projection. */
export type ListMediaAssetsData = {
	assets: MediaAssetSummary[];
	nextCursor?: string;
};

/** @public Shared with the standalone SDK projection. */
export type ListMediaAssetsSummaryData = {
	summary: string;
	totalCount: number;
	nextCursor?: string;
};

/** @public Shared with the standalone SDK projection. */
export type LaunchCampaignData = {
	outcome?: "created" | "replayed";
	youtubeEntries?: Array<{
		videoId: string;
		playlistId: string;
		selectionIndex: number;
	}>;
	summary: string;
	id: string;
	contentTitle: string;
	campaignType: CampaignType;
	status: CampaignDisplayStatus;
	budget: MoneyDisplay;
	budgetType: "DAILY" | "TOTAL";
	platforms: string[];
	deliveryState: "ACTIVE" | "PENDING_REVIEW" | "CONTENT_VALIDATION";
	isLive: boolean;
	nextSteps: string[];
	warnings?: string[];
};

export type CountryCatalogSource =
	"SMART_CAMPAIGN_COUNTRIES" | "GOOGLE_ADS_COUNTRIES";

export type AvailableCountry = {
	code: string;
	name: string;
	googleAdsId: number;
	dominantLanguage?: string;
};

/** @public Shared with the standalone SDK projection. */
export type ListAvailableCountriesData = {
	campaignType: CampaignType;
	source: CountryCatalogSource;
	countries: AvailableCountry[];
	totalCount: number;
	nextCursor?: string;
	notes: string[];
};

/** @public Shared with the standalone SDK projection. */
export type ListAvailableCountriesSummaryData = {
	summary: string;
	totalCount: number;
	nextCursor?: string;
};

export type ProductReadiness = {
	isReady: boolean;
	missingRequirements: string[];
	nextAction?: string;
	blockers: string[];
	warnings: string[];
};

/** @public Shared with the standalone SDK projection. */
export type GetOnboardingStatusData = {
	artistId: string;
	artistName: string;
	smartCampaign: ProductReadiness;
	youtube: ProductReadiness;
	overallNextAction?: string;
};

/** @public Shared with the standalone SDK projection. */
export type GetOnboardingStatusSummaryData = {
	summary: string;
	warnings?: string[];
	actionRequired?: string[];
};

type ProposalReadiness = WireOutput<typeof ProposalReadinessOutputSchema>;

export type GetCampaignReadinessData = {
	proposalReadiness?: ProposalReadiness | null | undefined;
	artistId: string;
	artistName: string;
	campaignType: CampaignType;
	blockingCodes: CampaignProposalBlockingCode[];
	isReady: boolean;
	blockingIssues: string[];
	budgetConstraints: GetCampaignReadinessBudgetConstraints | null;
	warnings: string[];
	missingInputs: string[];
	youtubeEntries?:
		| Array<{ playlistId?: string | null | undefined; videoId: string }>
		| undefined;
	normalizedTargeting:
		| { mode: "GLOBAL" }
		| { mode: "COUNTRIES"; countries: Array<{ code: string; name: string }> };
	recommendedNextAction: string;
};

export type CampaignProposalBlockingCode =
	| "budget_policy"
	| "currency_unavailable"
	| "daily_spending_limit"
	| "funding_unavailable"
	| "invalid_end_date"
	| "onboarding"
	| "unsupported_content_type";

export type GetCampaignReadinessBudgetConstraints = {
	budgetType: "DAILY" | "TOTAL" | null;
	currency: string;
	currencyExponent: number;
	effectiveDailyBudgetMinor: number | null;
	maximumBudgetMinor: number | null;
	maximumDailyBudgetMinor: number;
	maximumTotalBudgetMinor: number;
	minimumBudgetMinor: number | null;
	minimumCampaignDays: number;
	minimumDailyBudgetMinor: number;
	minimumEndDate: string;
	minimumTotalBudgetMinor: number;
};

/** @public Shared with the standalone SDK projection. */
export type GetCampaignReadinessSummaryData = {
	summary: string;
	warnings?: string[];
	actionRequired?: string[];
};

/** @public Shared with the standalone SDK projection. */
export type GetCampaignDeploymentStatusData = {
	campaignId: string;
	artistId: string;
	artistName: string;
	contentTitle: string;
	campaignType: CampaignType;
	status: CampaignDisplayStatus;
	deliveryState: "LIVE" | "PENDING" | "BLOCKED" | "PAUSED" | "ENDED";
	platforms: Array<{
		platform: "META" | "GOOGLE";
		status: string;
		linked?: boolean;
		hasDeploymentError?: boolean;
		/** @deprecated No longer returned. */
		linkedProviderId?: string;
		errorMessage?: string;
	}>;
	blockers: string[];
	warnings: string[];
	nextAction?: string;
};

/** @public Shared with the standalone SDK projection. */
export type GetCampaignDeploymentStatusSummaryData = {
	summary: string;
	warnings?: string[];
	actionRequired?: string[];
};
