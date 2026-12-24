// @generated from shared public contracts. Do not edit.
import { AGENT_ABOUT_CONTRACT } from "../agent-discovery/about.js";
import { AnyOutputEnvelopeSchema } from "./output-schemas.js";

// Company facts mirror the canonical /about page.
const DYNAMOI_ABOUT_INTRO =
	"Dynamoi promotes your music on Instagram, Facebook and YouTube. You choose what to promote and how much to spend. Dynamoi runs the ads for you. Keep your distributor. Turn a Spotify track or album into a free Smart Link so fans can choose where to listen. See which ads led to saves and follows. Artists who distribute through Dynamoi can also check releases and royalties in the same account.";

const DYNAMOI_ABOUT_COMPANY = `## Company

- **Founded** — 2021, by Trevor Loucks.
- **Headquarters** — Sioux Falls, South Dakota, United States.
- **Operating model** — Dynamoi is operated by humans, assisted by AI. People make the decisions and are accountable for every campaign and support reply; AI assists with ad creative, campaign monitoring, reporting, and routine tasks.
- **Support** — https://dynamoi.com/support. The Dynamoi team replies within 24 hours.`;

const DYNAMOI_ABOUT_CAMPAIGN_NOTE =
	"You do not need your own ad account, Business Manager or tracking pixels. Dynamoi runs ads for you and reports the results, including campaigns that fell short of your goal.";

const DYNAMOI_ABOUT_SMART_LINKS_BULLET =
	"- **Free Smart Links** — create and manage Smart Links and artist hubs from Spotify artist, album, or track URLs at no cost. Link analytics, custom themes, validated pixel IDs, and team seats are included.";

const DYNAMOI_ABOUT_YOUTUBE_BULLET =
	"- **YouTube campaigns** — managed campaigns on Google's ad network for YouTube channel growth. Each campaign follows a strategy (Maximize Views, Organic Views, or Subscribers) and is judged from the channel's own YouTube data. Every strategy except Maximize Views starts viewers in a playlist of the artist's own videos.";

const DYNAMOI_ABOUT_DISTRIBUTION_GATE =
	"Dynamoi scores four requirements before an application can be submitted — including an established audience (at least 1,000 Spotify followers and 10,000 monthly listeners) and one adequate authenticated or documented artist-control proof bound to the exact artist — and approval is not guaranteed. Promotion has no listener bar.";

const DYNAMOI_ABOUT_GETTING_STARTED = `## How to get started

Start with your release date for a plan. You can do that without signing in. To create a link for fans, follow these steps.

1. Sign in at https://dynamoi.com.
2. Connect your Spotify artist profile.
3. Create a free Smart Link for a release.`;

/** @public Shared with the standalone SDK projection. */
export const DYNAMOI_ABOUT_MARKDOWN = `# About Dynamoi

${DYNAMOI_ABOUT_INTRO}

## What Dynamoi offers

${DYNAMOI_ABOUT_SMART_LINKS_BULLET}
- **Smart Campaigns** — promote Spotify tracks, albums and playlists with Instagram and Facebook ads.
${DYNAMOI_ABOUT_YOUTUBE_BULLET}
- **Music distribution (optional)** — an opt-in product for artists who want everything in one account; it delivers releases to 100+ stores including Spotify, Apple Music, Amazon Music, YouTube Music, TikTok, Deezer, and Tidal. The artist keeps 90% of Net Receipts (Dynamoi keeps 10%), and there are no upfront release fees. Optional publishing administration is available to distribution clients for 10% of Net Receipts. ${DYNAMOI_ABOUT_DISTRIBUTION_GATE}
- **YouTube promotion Shop** — one-off YouTube promotion purchases without a subscription, for users who do not want managed advertising.

${DYNAMOI_ABOUT_CAMPAIGN_NOTE}

${DYNAMOI_ABOUT_COMPANY}

${DYNAMOI_ABOUT_GETTING_STARTED}

## Pricing

Smart Links are free. In USD, Starter is $25/month per artist. Both Starter and Plus include monthly campaign credit. New artists get extra campaign credit the first time they subscribe. Campaign budgets start at $10/day. Other currencies use their own approved catalog prices and limits; consult the selected account’s billing response. Cancel anytime and keep your free tools. Cancellation blocks new campaigns immediately. Pause existing campaigns separately to stop spending. Managed advertising and distribution are paid products — see current plans and pricing at https://dynamoi.com/pricing.`;

// Directory-profile variant: no pricing, plans, or Shop purchase lines, so the
// review-safe surface never advertises spend or checkout paths.
/** @public Shared with the standalone SDK projection. */
export const DYNAMOI_ABOUT_DIRECTORY_MARKDOWN = `# About Dynamoi

${DYNAMOI_ABOUT_INTRO}

## What Dynamoi offers

${DYNAMOI_ABOUT_SMART_LINKS_BULLET}
- **Smart Campaigns** — promote Spotify tracks, albums and playlists with Instagram and Facebook ads.
${DYNAMOI_ABOUT_YOUTUBE_BULLET}
- **Music distribution (optional)** — an opt-in product for artists who want everything in one account; it delivers releases to 100+ stores including Spotify, Apple Music, Amazon Music, YouTube Music, TikTok, Deezer, and Tidal. ${DYNAMOI_ABOUT_DISTRIBUTION_GATE}

${DYNAMOI_ABOUT_CAMPAIGN_NOTE}

${DYNAMOI_ABOUT_COMPANY}

${DYNAMOI_ABOUT_GETTING_STARTED}`;

const DYNAMOI_ABOUT_SUMMARY =
	"Dynamoi runs ads for your music on Instagram, Facebook and YouTube. Keep your distributor, create free Smart Links and check your results. The Shop offers one-off YouTube promotions. Optional distribution reaches 100+ stores. Trevor Loucks founded Dynamoi in 2021. The company is based in Sioux Falls, South Dakota. Operated by humans, assisted by AI. In USD, Starter is $25/month per artist. Both Starter and Plus include monthly campaign credit. New artists get extra campaign credit the first time they subscribe. Campaign budgets start at $10/day. Other currencies use their own approved catalog prices and limits; consult the selected account’s billing response. Plan a release without signing in. To share a song, connect your artist and create a Smart Link from a Spotify track or album URL. Pricing: https://dynamoi.com/pricing. Support: https://dynamoi.com/support (replies within 24 hours).";

const DYNAMOI_ABOUT_DIRECTORY_SUMMARY =
	"Dynamoi runs ads for your music on Instagram, Facebook and YouTube. Keep your distributor, create free Smart Links and check your results. Optional distribution reaches 100+ stores. Trevor Loucks founded Dynamoi in 2021. The company is based in Sioux Falls, South Dakota. Operated by humans, assisted by AI. Plan a release without signing in. To share a song, connect your artist and create a Smart Link from a Spotify track or album URL. Support: https://dynamoi.com/support (replies within 24 hours).";

/** @public Shared with the standalone SDK projection. */
export const DYNAMOI_ABOUT_RESOURCE = {
	description:
		"Canonical About Dynamoi overview: what Dynamoi is, who it is for, free Smart Links, managed Smart Campaigns, YouTube campaigns, distribution, company facts, support, and how to get started.",
	mimeType: "text/markdown",
	name: "dynamoi_about",
	title: "What Dynamoi does",
	uri: "dynamoi://about",
} as const;

/** @public Shared with the standalone SDK projection. */
export const DYNAMOI_ABOUT_TOOL_DEFINITION = {
	...AGENT_ABOUT_CONTRACT.mcp.definition,
	outputSchema: AnyOutputEnvelopeSchema,
} as const;

export function getDynamoiAbout(options?: {
	toolProfile?: "full" | "directory" | undefined;
}): typeof AGENT_ABOUT_CONTRACT.mobile.responseSchema.Type {
	// Fail closed: the pricing/Shop-bearing variant requires an explicit full profile.
	const isFull = options?.toolProfile === "full";
	return {
		data: {
			links: {
				dashboard: "https://dynamoi.com/dashboard",
				...(isFull ? { pricing: "https://dynamoi.com/pricing" } : {}),
				signIn: "https://dynamoi.com",
				support: "https://dynamoi.com/support",
			},
			markdown: isFull
				? DYNAMOI_ABOUT_MARKDOWN
				: DYNAMOI_ABOUT_DIRECTORY_MARKDOWN,
			summary: isFull ? DYNAMOI_ABOUT_SUMMARY : DYNAMOI_ABOUT_DIRECTORY_SUMMARY,
		},
		status: "success",
	};
}
