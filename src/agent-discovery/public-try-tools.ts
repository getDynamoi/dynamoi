// @generated from shared public contracts. Do not edit.
import * as Schema from "effect/Schema";
import { maxWire, minWire, trimWire } from "../wire-schema.js";

/** @public Published npm API of `@dynamoi/mcp/agent-discovery/public-try-tools`; external consumers may import it. */
export const PublicSpotifyPopularityInputSchema = Schema.Struct({
	spotifyUrl: maxWire(minWire(trimWire(Schema.String), 1), 2048).annotate({
		description: "Spotify artist, album, or track URL to inspect.",
	}),
});

/** @public Published npm API of `@dynamoi/mcp/agent-discovery/public-try-tools`; external consumers may import it. */
export const PublicYouTubeChannelAuditInputSchema = Schema.Struct({
	query: maxWire(minWire(trimWire(Schema.String), 1), 200).annotate({
		description: "YouTube channel URL, @handle, channel ID, or channel name.",
	}),
});

const annotations = {
	destructiveHint: false,
	idempotentHint: true,
	openWorldHint: true,
	readOnlyHint: true,
} as const;

const profiles = { directory: "excluded", full: "advertised" } as const;

const directoryReason =
	"Unauthenticated try-before-signup read for the full profile only; the review-safe directory catalog stays signed-in account tools.";

export const PUBLIC_SPOTIFY_POPULARITY_CONTRACT = {
	capabilityId: "agent_public_spotify_popularity",
	kind: "query",
	version: 1,
	mcp: {
		definition: {
			...annotations,
			description:
				"Check a Spotify artist's popularity and audience evidence from any Spotify artist, album, or track URL. Works without signing in. Read-only; returns the artist summary, popularity and audience metrics, and how fresh and complete the evidence is. Not a guarantee of future results.",
			name: "dynamoi_check_spotify_popularity",
			profiles,
			schema: PublicSpotifyPopularityInputSchema,
			title: "Check a Spotify artist’s popularity",
		},
		directoryReason,
		scopes: [],
	},
} as const;

/** @public Shared with the standalone SDK projection. */
export const PUBLIC_YOUTUBE_CHANNEL_AUDIT_CONTRACT = {
	capabilityId: "agent_public_youtube_channel_audit",
	kind: "query",
	version: 1,
	mcp: {
		definition: {
			...annotations,
			description:
				"Audit a public YouTube channel for promotion fit: channel summary and its ad-eligible videos, strongest first. Works without signing in. Read-only; accepts a channel URL, @handle, channel ID, or channel name.",
			name: "dynamoi_audit_youtube_channel",
			profiles,
			schema: PublicYouTubeChannelAuditInputSchema,
			title: "Audit YouTube channel",
		},
		directoryReason,
		scopes: [],
	},
} as const;

export const PUBLIC_SMART_LINK_DEFINITION = {
	...annotations,
	description:
		"Find an existing public Streamit Smart Link for a Spotify track, album or artist without signing in. Tracks lead to their parent release. Show the matching choices. If none match, keep the original URL for sign-in and confirmation. This never creates a page.",
	name: "dynamoi_preview_smart_link",
	profiles: { directory: "advertised", full: "advertised" },
	schema: PublicSpotifyPopularityInputSchema,
	title: "Find a public Smart Link",
} as const;
