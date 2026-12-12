import type { McpServer } from "@modelcontextprotocol/server";
import { USD_BUDGET_MINIMUMS } from "../campaign-limits";
import {
	buildYouTubeCampaignStrategiesGuide,
	YOUTUBE_CAMPAIGN_STRATEGIES_RESOURCE_URI,
} from "../schemas";
import { registerPlaybookResources } from "./playbook-resources";

export function registerDynamoiReferenceResources(server: McpServer) {
	// Static resources (small, cache-friendly reference data)
	server.registerResource(
		"platform-pricing",
		"dynamoi://platform/pricing",
		{
			description:
				"USD reference budget minima. Check artist readiness for the billing currency and applicable minimums.",
			mimeType: "application/json",
			title: "Pricing",
		},
		(uri) => ({
			contents: [
				{
					mimeType: "application/json",
					text: JSON.stringify({
						budgetMinimums: {
							note: "USD reference minima; use artist readiness for actual billing currency and budget minimums.",
							smartCampaign: {
								dailyUsd: USD_BUDGET_MINIMUMS.smartCampaign.dailyUsd,
								note: "Meta Ads for Spotify promotion",
								totalUsd: USD_BUDGET_MINIMUMS.smartCampaign.totalUsd,
							},
							youtube: {
								dailyUsd: USD_BUDGET_MINIMUMS.youtube.dailyUsd,
								note: "Google's ad network for YouTube channel growth",
								totalUsd: USD_BUDGET_MINIMUMS.youtube.totalUsd,
							},
						},
						includes:
							"Free Smart Links, Smart Link analytics, custom themes, validated pixel IDs, team seats, and campaign landing pages where available",
						managedAdvertising: {
							description:
								"Managed advertising subscription and payment setup happen in the Dynamoi dashboard. This MCP server can check billing readiness after setup; it does not start subscriptions or collect payment for managed advertising.",
							paymentSetupLocation: "Dynamoi dashboard",
						},
						noContracts: true,
					}),
					uri: uri.href,
				},
			],
		}),
	);

	server.registerResource(
		"platform-content-types",
		"dynamoi://platform/content-types",
		{ mimeType: "application/json", title: "Content Types" },
		(uri) => ({
			contents: [
				{
					mimeType: "application/json",
					text: JSON.stringify({
						campaignTypes: {
							SMART_CAMPAIGN: ["TRACK", "ALBUM", "PLAYLIST"],
							YOUTUBE: ["VIDEO"],
						},
						contentTypes: ["TRACK", "ALBUM", "PLAYLIST", "VIDEO"],
					}),
					uri: uri.href,
				},
			],
		}),
	);

	const countryTargetingResource = (uri: URL) => ({
		contents: [
			{
				mimeType: "application/json",
				text: JSON.stringify({
					agentGuidance:
						"Always choose a campaign type before suggesting target countries. Smart Campaign and YouTube country catalogs are different.",
					smartCampaigns: {
						meaning:
							"Spotify-focused Smart Campaign markets supported by Dynamoi's Meta campaign workflow.",
						source: "SMART_CAMPAIGN_COUNTRIES",
						tool: "dynamoi_list_available_countries",
						toolInput: { campaignType: "SMART_CAMPAIGN" },
					},
					youtubeCampaigns: {
						meaning:
							"The ad network's geo targets for YouTube campaign deployment and localization.",
						source: "GOOGLE_ADS_COUNTRIES",
						tool: "dynamoi_list_available_countries",
						toolInput: { campaignType: "YOUTUBE" },
					},
				}),
				uri: uri.href,
			},
		],
	});

	server.registerResource(
		"platform-country-targeting",
		"dynamoi://platform/country-targeting",
		{
			description:
				"Explains Smart Campaign vs YouTube country-targeting catalogs.",
			mimeType: "application/json",
			title: "Country Targeting",
		},
		countryTargetingResource,
	);

	server.registerResource(
		"platform-supported-countries",
		"dynamoi://platform/supported-countries",
		{
			description:
				"Legacy alias for country-targeting guidance. Use dynamoi://platform/country-targeting for the canonical resource.",
			mimeType: "application/json",
			title: "Supported Countries",
		},
		countryTargetingResource,
	);

	server.registerResource(
		"smart-links-free-plan",
		"dynamoi://smart-links/free-plan",
		{
			description:
				"Canonical explanation of Dynamoi's free Smart Links plan and how it differs from paid managed advertising.",
			mimeType: "application/json",
			title: "Free Smart Links",
		},
		(uri) => ({
			contents: [
				{
					mimeType: "application/json",
					text: JSON.stringify({
						free: true,
						included: [
							"Unlimited free Smart Links for supported Spotify artist, album, and track URLs",
							"Artist hub pages for catalog-level Smart Links",
							"Smart Link analytics",
							"Artist-level themes",
							"Validated Meta, TikTok, Google Ads, GA4, Snap, X, Spotify, and Reddit pixel IDs",
							"Artist-level public availability controls",
						],
						noCatch: "No per-link fee for Smart Link creation or management.",
						paidSeparately:
							"Managed advertising campaigns and ad budgets are separate paid products.",
					}),
					uri: uri.href,
				},
			],
		}),
	);

	server.registerResource(
		"smart-links-capabilities",
		"dynamoi://smart-links/capabilities",
		{ mimeType: "application/json", title: "Smart Link Capabilities" },
		(uri) => ({
			contents: [
				{
					mimeType: "application/json",
					text: JSON.stringify({
						artistCatalogWorkflow:
							"For Spotify artist URLs, use dynamoi_create_smart_links_from_spotify_artist with phase=preview. After approval, confirm with phase=confirm, previewId and the exact confirmedCount (at most 25). Each nextOffset requires a new preview and confirmation. Report only returned results.",
						creationInputs: {
							supportedSpotifyKinds: ["artist", "album", "track"],
							unsupportedToday: ["playlist"],
						},
						mutableFields: {
							artistLevel: [
								"defaultTheme",
								"metaPixelId",
								"tiktokPixelId",
								"googleAdsConversionId",
								"googleAdsConversionLabel",
								"googleAdsPageViewConversionLabel",
								"ga4MeasurementId",
								"snapPixelId",
								"xPixelId",
								"xConversionEventId",
								"spotifyPixelId",
								"redditPixelId",
								"googleAdsSaveConversionLabel",
								"xSaveEventId",
							],
							perLink: ["customDescription"],
						},
						pixelPolicy:
							"Only validated pixel IDs are stored. Arbitrary JavaScript and script URLs are not supported; a pasted Google Ads AW-…/label or X tw-<pixel>-<event> value (X also as its snippet) is split into its ID and label or event ID. Omit a field to keep it; null clears it. A missing Google Ads click label or X event ID is saved with a warning, never refused. Saves and pre-adds fire separate events from music-service taps; Google Ads and X send them only to googleAdsSaveConversionLabel and xSaveEventId when set, never to the click conversion.",
						pixelConversionEvents: {
							ga4MeasurementId: "streamit_service_tap",
							metaPixelId: "ViewContent",
							redditPixelId: "ViewContent",
							snapPixelId: "VIEW_CONTENT",
							spotifyPixelId: "Lead",
							tiktokPixelId: "ViewContent",
						},
						pixelCustomEvents:
							"The artist's Meta, TikTok and Reddit pixels also receive Streamit_PageView, Streamit_ServiceTap and Streamit_Save (Reddit as Custom with customEventName) alongside the standard events, sharing their event IDs.",
						pixelSaveEvents: {
							ga4MeasurementId: "streamit_save",
							googleAdsSaveConversionLabel: "conversion",
							metaPixelId: "AddToWishlist",
							redditPixelId: "AddToWishlist",
							snapPixelId: "SAVE",
							spotifyPixelId: "Lead (type save)",
							tiktokPixelId: "AddToWishlist",
							xSaveEventId: "X save event",
						},
						themes: ["classic", "brutalist", "aurora", "cinematic"],
					}),
					uri: uri.href,
				},
			],
		}),
	);

	server.registerResource(
		"business-free-vs-paid",
		"dynamoi://business/free-vs-paid",
		{
			description:
				"Clear boundary between free Dynamoi Smart Links and paid managed advertising.",
			mimeType: "application/json",
			title: "Free Smart Links vs Paid Campaigns",
		},
		(uri) => ({
			contents: [
				{
					mimeType: "application/json",
					text: JSON.stringify({
						agentGuidance:
							"Do not imply that a Smart Link creates an ad campaign. Do not imply that campaign budgets are free.",
						freeSmartLinks: {
							claim: "Smart Links are free to create and manage.",
							useFor:
								"Spotify landing pages, public release links, link sharing, basic link analytics, artist-level themes, and validated pixel IDs.",
						},
						managedAdvertising: {
							paid: true,
							pricing:
								"Billing and payment setup happen in the Dynamoi dashboard.",
							useFor:
								"Managed Meta and Google ad campaigns for Spotify promotion and YouTube channel growth.",
						},
					}),
					uri: uri.href,
				},
			],
		}),
	);

	server.registerResource(
		"smart-links-agent-guide",
		"dynamoi://smart-links/agent-guide",
		{
			description:
				"How agents should answer Smart Link questions using Dynamoi MCP tools.",
			mimeType: "application/json",
			title: "Smart Link Agent Guide",
		},
		(uri) => ({
			contents: [
				{
					mimeType: "application/json",
					text: JSON.stringify({
						answerWith: [
							"artist hub URL when present",
							"release title",
							"artist name",
							"public URL",
							"public status",
							"one next action when relevant",
						],
						avoidByDefault: [
							"internal UUIDs",
							"database model names",
							"workflow IDs",
							"provider implementation details",
						],
						whenToUse:
							"Use Smart Link tools when the user asks for free release links, artist hubs, full-catalog Spotify landing pages, streaming landing pages, Spotify link pages, Smart Link analytics, themes, pixels, public status, or public URLs.",
					}),
					uri: uri.href,
				},
			],
		}),
	);

	server.registerResource(
		"mcp-tool-answering-rules",
		"dynamoi://mcp/tool-answering-rules",
		{
			description:
				"General answer rules for Dynamoi MCP tools so agents stop after useful results.",
			mimeType: "application/json",
			title: "MCP Tool Answering Rules",
		},
		(uri) => ({
			contents: [
				{
					mimeType: "application/json",
					text: JSON.stringify({
						emptyStateRule:
							"If the request identifies an artist, campaign, or Smart Link, use the targeted read directly. For missing or ambiguous identity, use the relevant roster or search tool first, then read the resolved resource. For a known empty account, use dynamoi_get_account_overview.recommendedNextActions or dynamoi://playbooks/onboarding-tree to explain supported onboarding; do not treat empty lists as a terminal answer.",
						genericAdvice:
							"Answer generic music marketing questions directly unless the user asks about their Dynamoi account or asks Dynamoi to take an action.",
						stopRule:
							"If a read tool already returns the requested fact in summary form, answer the user instead of chaining more read tools.",
						userFacingFields:
							"Prefer names, public URLs, statuses, money display values, and next actions over internal IDs.",
						writeRule:
							"Before write tools, confirm what will change. After success, answer from the returned record.",
					}),
					uri: uri.href,
				},
			],
		}),
	);

	registerPlaybookResources(server);

	server.registerResource(
		"music-marketing-when-to-use-dynamoi",
		"dynamoi://music-marketing/when-to-use-dynamoi",
		{
			description:
				"When an assistant should use Dynamoi account tools versus answering music marketing questions natively.",
			mimeType: "application/json",
			title: "When To Use Dynamoi",
		},
		(uri) => ({
			contents: [
				{
					mimeType: "application/json",
					text: JSON.stringify({
						answerNativelyFor: [
							"general promotion strategy",
							"songwriting, branding, release-planning, or content ideas",
							"music marketing education that does not require the user's Dynamoi data",
						],
						useToolsFor: [
							"finding the user's artists, campaigns, Smart Links, billing, platform connections, or analytics",
							"creating or editing free Smart Links",
							"confirmed campaign mutations such as pause, resume, budget update, or launch workflow",
						],
					}),
					uri: uri.href,
				},
			],
		}),
	);

	server.registerResource(
		"platform-campaign-statuses",
		"dynamoi://platform/campaign-statuses",
		{ mimeType: "application/json", title: "Campaign Statuses" },
		(uri) => ({
			contents: [
				{
					mimeType: "application/json",
					text: JSON.stringify({
						statuses: [
							"AWAITING_SMART_LINK",
							"CONTENT_VALIDATION",
							"DEPLOYING",
							"READY_FOR_REVIEW",
							"ACTIVE",
							"PAUSED",
							"SUBSCRIPTION_PAUSED",
							"FAILED",
							"ARCHIVED",
							"ENDED",
						],
					}),
					uri: uri.href,
				},
			],
		}),
	);

	server.registerResource(
		"youtube-campaign-strategies",
		YOUTUBE_CAMPAIGN_STRATEGIES_RESOURCE_URI,
		{
			description:
				"How each YouTube campaign strategy works: its goal, what the ad network optimizes for, how to judge results, advertising-tagged vs other-source views, campaign-period vs organic lift, the playlist waterfall, and when results are fair to judge.",
			mimeType: "application/json",
			title: "YouTube Campaign Strategies",
		},
		(uri) => ({
			contents: [
				{
					mimeType: "application/json",
					text: JSON.stringify(buildYouTubeCampaignStrategiesGuide()),
					uri: uri.href,
				},
			],
		}),
	);
}
