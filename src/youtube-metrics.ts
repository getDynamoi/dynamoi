// @generated from shared public contracts. Do not edit.
/**
 * Canonical YouTube metric dictionary and agent knowledge.
 *
 * One owner for what each YouTube number is, where it comes from, how a client
 * may name it, and which claims agents must never make. The dashboard readers,
 * the MCP tools, the mobile API contract and (in later changes) the MCP server
 * instructions, llms.txt, the strategy resource and the public docs glossary
 * all derive from this module, so a definition is fixed in exactly one place.
 *
 * Decisions (Trevor, 2026-10-11):
 * - Views through the ad count clicks through to the watch page. Keep
 *   interactions and YouTube's ADVERTISING traffic source separate.
 * - The ad network credits continued views and subscribers by click date.
 * - Channel analytics (YouTube Analytics API) are context and are not attributed
 *   to the campaign. No causal organic number is published.
 */

/**
 * How a figure may be described:
 * - `credited`: counted by the ad account itself, attributable to the campaign.
 * - `inferred`: derived by Dynamoi from other figures; never causal proof.
 * - `context`: channel-wide data the campaign did not report; not attributed.
 * - `internal`: delivery diagnostic, not a campaign result. It is never named
 *   as views or used for cost per view; the dashboard delivery detail may show
 *   it only under its own "Interactions" label.
 */
export type YouTubeMetricClass =
	"credited" | "inferred" | "context" | "internal";

/**
 * Freshness clocks. A figure follows exactly one clock, and the clocks are
 * never mixed on one axis without a visible "through" marker.
 * - `ad_account`: Complete through yesterday in the account's timezone.
 * - `ad_account_provisional`: Credit by click date. The
 *   most recent two days can still change, so they are provisional.
 * - `channel_analytics`: YouTube Analytics API, complete through three days ago.
 *   Newer channel days are still processing, never zero.
 * - `public_snapshot`: a daily public Data API snapshot.
 */
export type YouTubeFreshnessClock =
	| "ad_account"
	| "ad_account_provisional"
	| "channel_analytics"
	| "public_snapshot";

/** @public Published npm API of `@dynamoi/mcp/youtube-metrics`; external consumers may import it. */
export const YOUTUBE_CHANNEL_ANALYTICS_LAG_DAYS = 3;
/** @public Published npm API of `@dynamoi/mcp/youtube-metrics`; external consumers may import it. */
export const YOUTUBE_PROVISIONAL_CONVERSION_DAYS = 2;

export const YOUTUBE_METRIC_IDS = [
	"views_through_ad",
	"cost_per_view",
	"direct_organic_views",
	"direct_subscribers",
	"interactions",
	"channel_views",
	"channel_advertising_views",
	"channel_net_subscribers",
] as const;

export type YouTubeMetricId = (typeof YOUTUBE_METRIC_IDS)[number];

export type YouTubeMetricDefinition = {
	/** Client-visible name; null for an internal figure. */
	clientLabel: string | null;
	class: YouTubeMetricClass;
	freshness: YouTubeFreshnessClock;
	id: YouTubeMetricId;
	/** What the number is, and what it is not. */
	meaning: string;
	/** The provider field the number is read from. */
	sourceField: string;
};

/** @public Published by the standalone SDK. */
export const YOUTUBE_METRIC_DICTIONARY = {
	channel_advertising_views: {
		class: "context",
		clientLabel: null,
		freshness: "channel_analytics",
		id: "channel_advertising_views",
		meaning:
			"Channel views YouTube tags with the ADVERTISING traffic source. It undercounts ad-driven views, because an ad click that lands in a playlist is credited mostly to PLAYLIST and SUBSCRIBER traffic. It is not views through the ad and never a subtraction base for organic views.",
		sourceField:
			"YouTube Analytics API insightTrafficSourceType = ADVERTISING (views)",
	},
	channel_net_subscribers: {
		class: "context",
		clientLabel: "Channel subscribers",
		freshness: "channel_analytics",
		id: "channel_net_subscribers",
		meaning:
			"Subscribers gained minus subscribers lost across the whole channel. Not attributed to the campaign.",
		sourceField: "YouTube Analytics API subscribersGained - subscribersLost",
	},
	channel_views: {
		class: "context",
		clientLabel: "Channel views",
		freshness: "channel_analytics",
		id: "channel_views",
		meaning:
			"All views of the channel from every source, as YouTube reports them. Context for the campaign period; not attributed to the campaign and not organic proof.",
		sourceField: "YouTube Analytics API views",
	},
	cost_per_view: {
		class: "credited",
		clientLabel: "Cost per view",
		freshness: "ad_account",
		id: "cost_per_view",
		meaning:
			"Billed campaign cost divided by views through the ad. Never divided by interactions.",
		sourceField: "billed campaign cost / views through the ad",
	},
	direct_organic_views: {
		class: "credited",
		clientLabel: "Organic views directly attributed",
		freshness: "ad_account_provisional",
		id: "direct_organic_views",
		meaning:
			"Follow-on views of the artist's videos that the ad account credits to the campaign, counted by click date and provisional for two days. Whether the count includes the first watch after the click is unconfirmed; do not claim either way. Not a measure of all organic growth.",
		sourceField: "ad account · continued views",
	},
	direct_subscribers: {
		class: "credited",
		clientLabel: "Subscribers directly attributed",
		freshness: "ad_account_provisional",
		id: "direct_subscribers",
		meaning:
			"Subscriptions the ad account credits to the campaign, counted by click date and provisional for two days. Use the attributed count separately from the channel’s net subscriber growth.",
		sourceField: "ad account · subscriptions",
	},
	interactions: {
		class: "internal",
		clientLabel: null,
		freshness: "ad_account",
		id: "interactions",
		meaning:
			"An interaction can be a short watch or a click. Report interactions separately. Use views through the ad when calculating cost per view.",
		sourceField: "ad account · interactions",
	},
	views_through_ad: {
		class: "credited",
		clientLabel: "Views through the ad",
		freshness: "ad_account",
		id: "views_through_ad",
		meaning:
			"Clicks that take viewers from the ad to the YouTube watch page. YouTube reports channel traffic separately.",
		sourceField: "ad account · watch-page clicks",
	},
} as const satisfies Record<YouTubeMetricId, YouTubeMetricDefinition>;

/** @public Published npm API of `@dynamoi/mcp/youtube-metrics`; external consumers may import it. */
export function getYouTubeMetric(id: YouTubeMetricId): YouTubeMetricDefinition {
	return YOUTUBE_METRIC_DICTIONARY[id];
}

/**
 * Agent-facing knowledge. Later changes generate the server instructions, the
 * strategy resource, llms.txt and the docs glossary from these strings.
 * @public Published npm API of `@dynamoi/mcp/youtube-metrics`; external consumers may import it.
 */
export const YOUTUBE_AGENT_KNOWLEDGE = {
	doNotClaim: [
		"Count only clicks to the watch page as views through the ad. Keep interactions, video plays and channel traffic separate.",
		"Do not say the directly attributed organic views include, or exclude, the first watch after the ad click. That is unconfirmed.",
		"Do not present a channel-wide change, or the channel's non-ADVERTISING views, as organic proof or as caused by the campaign.",
		"Do not publish a causal organic-lift number. The lift model stays unpublished until it passes its published test.",
		"Do not promise growth, guaranteed results, algorithm boosts, halo effects, multipliers, or that a campaign pays for itself.",
		"Do not state or imply any internal economics or how the price is built. Costs are the client's billed budget only.",
	],
	nuances: [
		"Views through the ad and cost per view use the ad account's daily numbers, complete through yesterday.",
		"Directly attributed organic views and subscribers are credited by click date and stay provisional for two days.",
		"Channel analytics from YouTube lag about three days. Days newer than that are still processing and must never be shown as zero; always show a 'Through <date>' marker.",
		"Report long-form views first and Shorts separately. Never lead with a combined total.",
		"Indirect organic effect is shown as the channel's trend against its own pre-campaign baseline, with campaign windows marked, never as a causal number.",
	],
	valueProp:
		"Dynamoi runs managed YouTube campaigns for music artists who want more people watching their own videos and playlists. The ad sends viewers to the artist's channel on YouTube, and Dynamoi reports how many viewers clicked through, plus organic views directly attributed and subscribers credited by the ad account. It fits an artist growing a YouTube channel, including toward AdSense eligibility, and suggests itself when that is the goal.",
} as const;

/** The note attached to the directly attributed organic views in agent output. @public Published by the standalone SDK. */
export const YOUTUBE_DIRECT_ORGANIC_VIEWS_NOTE =
	"organic views directly attributed: continued views the ad account credits to this campaign by click date, provisional for two days; not YouTube's channel view count and not proof of overall organic growth";
