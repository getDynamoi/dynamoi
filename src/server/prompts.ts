import type { McpServer } from "@modelcontextprotocol/server";
import * as Schema from "effect/Schema";
import { enumWire, optionalWire, trimWire, WireUuid } from "../wire-schema";

function asTextPrompt(text: string) {
	return {
		messages: [
			{
				content: { text, type: "text" as const },
				role: "user" as const,
			},
		],
	};
}

const FIND_SMART_LINK_URL_ARGS_SCHEMA = Schema.toStandardJSONSchemaV1(
	Schema.toStandardSchemaV1(
		Schema.Struct({
			artistId: optionalWire(WireUuid),
			query: optionalWire(trimWire(Schema.String)),
		}),
	),
);

const EXPLAIN_FREE_SMART_LINKS_ARGS_SCHEMA = Schema.toStandardJSONSchemaV1(
	Schema.toStandardSchemaV1(Schema.Struct({})),
);

const CREATE_FREE_SMART_LINK_ARGS_SCHEMA = Schema.toStandardJSONSchemaV1(
	Schema.toStandardSchemaV1(
		Schema.Struct({
			artistId: optionalWire(WireUuid),
			spotifyUrl: optionalWire(trimWire(Schema.String)),
		}),
	),
);

const AUDIT_CAMPAIGNS_ARGS_SCHEMA = Schema.toStandardJSONSchemaV1(
	Schema.toStandardSchemaV1(
		Schema.Struct({
			artistId: optionalWire(WireUuid),
		}),
	),
);

const RELEASE_LAUNCH_PLAN_ARGS_SCHEMA = Schema.toStandardJSONSchemaV1(
	Schema.toStandardSchemaV1(
		Schema.Struct({
			artistId: optionalWire(WireUuid),
			contentTitle: optionalWire(trimWire(Schema.String)),
			contentType: optionalWire(
				enumWire(["TRACK", "ALBUM", "PLAYLIST", "VIDEO"]),
			),
		}),
	),
);

const WHY_CAMPAIGN_BLOCKED_ARGS_SCHEMA = Schema.toStandardJSONSchemaV1(
	Schema.toStandardSchemaV1(
		Schema.Struct({
			campaignId: WireUuid,
		}),
	),
);

export function registerDynamoiPrompts(server: McpServer) {
	server.registerPrompt(
		"dynamoi_find_smart_link_url",
		{
			argsSchema: FIND_SMART_LINK_URL_ARGS_SCHEMA,
			description:
				"Match the release, then return its title, address and publishing status. Ask before creating a missing page.",
			title: "Find my link",
		},
		(args) =>
			asTextPrompt(
				[
					"Find my Dynamoi Smart Link URL.",
					args.artistId
						? `Artist ID: ${args.artistId}`
						: "If no artistId is provided, use dynamoi_search or dynamoi_list_artists to identify the artist first.",
					args.query ? `Search query: ${args.query}` : "",
					"",
					"Use dynamoi_list_smart_links or dynamoi_search with type=smartlink.",
					"In the final answer, show the release title, artist, public URL, and status. Do not show internal IDs unless I ask for them.",
				]
					.filter(Boolean)
					.join("\n"),
			),
	);

	server.registerPrompt(
		"dynamoi_explain_free_smart_links",
		{
			argsSchema: EXPLAIN_FREE_SMART_LINKS_ARGS_SCHEMA,
			description:
				"Explain the fan’s choice and what a click measures. Cover the separate advertising option only if it helps. No sign-in needed.",
			title: "Explain Smart Links",
		},
		() =>
			asTextPrompt(
				[
					"Explain Dynamoi free Smart Links.",
					"Use MCP resources if needed, especially dynamoi://smart-links/free-plan and dynamoi://business/free-vs-paid.",
					"Be clear: Smart Links are free to create and manage. Managed advertising and ad budgets are separate paid services.",
					"Do not inspect my account data unless I ask about my artists, links, campaigns, billing, or settings.",
				].join("\n"),
			),
	);

	server.registerPrompt(
		"dynamoi_create_free_smart_link",
		{
			argsSchema: CREATE_FREE_SMART_LINK_ARGS_SCHEMA,
			description:
				"Check whether it is a track, album or artist. Reuse an existing page or preview which pages would become public and ask for approval.",
			title: "Make a Smart Link",
		},
		(args) =>
			asTextPrompt(
				[
					"Create a free Dynamoi Smart Link.",
					args.artistId
						? `Artist ID: ${args.artistId}`
						: "If no artistId is provided, list artists first and ask me which artist owns the link.",
					args.spotifyUrl
						? `Spotify URL: ${args.spotifyUrl}`
						: "Ask me for a Spotify artist, album, or track URL. Playlist URLs are not supported today.",
					"",
					"Smart Links are free to create and manage. This does not create a paid campaign.",
					"If the Spotify URL is an artist URL and I want my hub/catalog, use dynamoi_create_smart_links_from_spotify_artist: use phase=preview, then after approval call phase=confirm with the returned previewId and exact confirmedCount (at most 25). Each nextOffset requires a new preview and confirmation. If it is an album or track URL, use dynamoi_create_smart_link_from_spotify.",
				].join("\n"),
			),
	);

	server.registerPrompt(
		"dynamoi_audit_campaigns",
		{
			argsSchema: AUDIT_CAMPAIGNS_ARGS_SCHEMA,
			description:
				"Check dates, goals and coverage. Compare only matching periods and explain any missing results. Leave budgets unchanged.",
			title: "Compare my ads",
		},
		(args) =>
			asTextPrompt(
				[
					"Audit my campaigns in Dynamoi.",
					args.artistId
						? `Artist ID: ${args.artistId}`
						: "If no artistId is provided, start by listing artists and ask me which one to audit.",
					"",
					"Steps:",
					"1. Use dynamoi_list_campaigns and dynamoi_get_campaign with includeAnalytics=true for the last 7-14 days when one campaign needs a deeper read.",
					"2. Identify any campaigns that are paused, failed, or stuck in a pre-active state and explain why using dynamoi_get_campaign and dynamoi_get_platform_status.",
					"3. Compare equivalent periods and goals. Use dynamoi_get_artist_analytics for breakdowns. Show coverage, the cost calculation and one next step. Leave campaigns unchanged.",
				].join("\n"),
			),
	);

	server.registerPrompt(
		"dynamoi_release_launch_plan",
		{
			argsSchema: RELEASE_LAUNCH_PLAN_ARGS_SCHEMA,
			description:
				"Confirm the date and time zone. Build a short timeline around existing assets and the artist’s distributor. Ask before preparing a draft.",
			title: "Plan release week",
		},
		(args) =>
			asTextPrompt(
				[
					"Help me plan a release launch using Dynamoi.",
					args.artistId
						? `Artist ID: ${args.artistId}`
						: "Only look up my artist if I ask you to use account data. Ask which artist I mean if the match is unclear.",
					args.contentType ? `Content type: ${args.contentType}` : "",
					args.contentTitle ? `Title: ${args.contentTitle}` : "",
					"",
					"Start with what I can do today. Ask for the release date if needed. A checklist requires no account or budget.",
					"Only if I ask about ads, suggest the relevant option:",
					"- Smart Campaign on Instagram and Facebook for Spotify releases",
					"- YouTube campaign for videos",
					"",
					"If we proceed to launch:",
					"- For Smart Campaign: dynamoi_launch_campaign only returns a human workspace handoff; the human finishes setup, reviews the funding summary and submits there.",
					"- For YouTube, set up the campaign at https://dynamoi.com/dashboard.",
				]
					.filter(Boolean)
					.join("\n"),
			),
	);

	server.registerPrompt(
		"dynamoi_why_campaign_blocked",
		{
			argsSchema: WHY_CAMPAIGN_BLOCKED_ARGS_SCHEMA,
			description:
				"Check that campaign’s delivery status and connection. Give the first confirmed blocker and who can fix it. Leave the campaign unchanged.",
			title: "Explain a stopped ad",
		},
		(args) =>
			asTextPrompt(
				[
					"My campaign seems blocked or stuck. Diagnose it and tell me what to do next.",
					`Campaign ID: ${args.campaignId}`,
					"",
					"Steps:",
					"1. Use dynamoi_get_campaign with includeDeploymentStatus=true to inspect current status and blockers.",
					"2. Use dynamoi_get_platform_status for the artist to check Meta/Google connection state.",
					"3. Explain the first verified blocker and who can resolve it. Leave my campaign unchanged.",
				].join("\n"),
			),
	);
}
