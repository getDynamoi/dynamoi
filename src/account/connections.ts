import { strictStruct } from "../wire-collections.js";
import {
	enumWire,
	WireUuid,
	maxWire,
	optionalWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

/** @public Published by the standalone SDK. */
export const input = strictStruct({
	artistId: formatWire(Schema.String, WireUuid),
	format: optionalWire(enumWire(["json", "summary"])),
	purpose: optionalWire(enumWire(["advertising", "distribution_identity"])),
	userIntentSummary: optionalWire(maxWire(trimWire(Schema.String), 500)),
});

const exposure = {
	profiles: { full: "advertised", directory: "advertised" },
	readOnlyHint: false,
	destructiveHint: true,
	openWorldHint: true,
	idempotentHint: true,
	schema: input,
} as const;

export const META_CONNECTION_CONTRACT = {
	capabilityId: "connected_apps",
	kind: "command",
	version: 1,
	mcp: {
		definition: {
			...exposure,
			name: "dynamoi_start_meta_connection",
			title: "Connect Facebook and Instagram",
			description:
				"Use this when the user is ready to connect a Facebook Page and Instagram professional account to one Dynamoi artist. Set purpose=distribution_identity only after dynamoi_get_distribution_application confirms a connected Spotify profile with at least 1,000 followers and 10,000 verified monthly listeners. Wait if either count is unavailable. This starts a least-privilege identity connection; that flow does not require advertising billing, and its result is checked with dynamoi_get_distribution_application. Use purpose=advertising (the default) for Spotify Smart Campaigns; advertising requires active billing and is checked with dynamoi_get_platform_status until platforms.meta.status is oauth_complete, partnership_pending, or partnership_active. Advertising returns billing_required when inactive and billing_check_unavailable for a transient verification failure. This returns a signed Meta OAuth URL and may include a Page/Instagram selection step.",
		},
		scopes: ["dynamoi:read", "dynamoi:platform.write"],
		directoryReason:
			"Existing user-present Meta OAuth handoff; agents never grant provider consent.",
	},
} as const;

/** @public Shared with the standalone SDK projection. */
export const YOUTUBE_CONNECTION_CONTRACT = {
	capabilityId: "connected_apps",
	kind: "command",
	version: 1,
	mcp: {
		definition: {
			...exposure,
			name: "dynamoi_start_youtube_channel_link",
			title: "Start YouTube Channel Link",
			description:
				"Use this when the user wants to grow a YouTube channel with Dynamoi campaigns or is ready to link a channel to one Dynamoi artist from chat. Set purpose=distribution_identity only after dynamoi_get_distribution_application confirms a connected Spotify profile with at least 1,000 followers and 10,000 verified monthly listeners. Wait if either count is unavailable. This starts a least-privilege identity connection; that flow does not require advertising billing or Google Ads linking, and its result is checked with dynamoi_get_distribution_application. Use purpose=advertising (the default) for managed YouTube promotion, then poll dynamoi_get_platform_status until platforms.youtube.connected is true. The tool returns a Google OAuth URL bound to the signed-in user and artist.",
		},
		scopes: ["dynamoi:read", "dynamoi:platform.write"],
		directoryReason:
			"Existing user-present Google OAuth handoff; agents never grant provider consent.",
	},
} as const;
