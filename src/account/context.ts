// @generated from shared public contracts. Do not edit.
import { strictStruct, mutableArray } from "../wire-collections.js";
import { NonNegativeInteger } from "../integer-wire.js";
import {
	WireEmptyObject,
	WireUuid,
	maxWire,
	minWire,
	optionalWire,
	strictWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import {
	ToolFormatSchema,
	DynamoiListArtistsInputSchema,
	DynamoiGetCurrentUserInputSchema,
} from "./mcp.js";

/** @public Published by the standalone SDK. */
export const DynamoiGetArtistInputSchema = strictStruct({
	artistId: formatWire(Schema.String, WireUuid),
	format: optionalWire(ToolFormatSchema),
});

export const ACCOUNT_OVERVIEW_CONTRACT = {
	capabilityId: "artist_context",
	kind: "query",
	version: 1,
	mcp: {
		scopes: ["dynamoi:read"],
		directoryReason: "Read-only account orientation.",
		definition: {
			description:
				"Start here when a musician asks to promote a new single, check how a release is doing, make a song link, get music on Spotify, or grow a YouTube channel and the artist is not yet identified. Use this when the user explicitly asks about the signed-in Dynamoi account itself, such as who is logged in, how many organizations or artists it can access, or whether account-level platform connections exist. Pass intent to match that explicit account question; it defaults to account_overview. Do not use this to confirm a specific Meta or YouTube onboarding attempt because this account-level state can span multiple artists; use dynamoi_get_platform_status for the target artist instead. Do not use this to enumerate artists one by one; use dynamoi_list_artists for that. Never use this to 'check context' before answering generic Instagram, lyrics, songwriting, or marketing-advice questions, even if Dynamoi is attached.",
			destructiveHint: false,
			name: "dynamoi_get_account_overview",
			openWorldHint: false,
			readOnlyHint: true,
			schema: DynamoiGetCurrentUserInputSchema,
			title: "Get Account Overview",
			profiles: { full: "advertised", directory: "advertised" },
		},
	},
} as const;

export const ARTIST_ROSTER_CONTRACT = {
	capabilityId: "artist_context",
	kind: "query",
	version: 1,
	mcp: {
		scopes: ["dynamoi:read"],
		directoryReason: "Read-only authorized artist roster.",
		definition: {
			description:
				"Use this when the user wants to see which artists or YouTube channels they manage, along with billing status, active campaign count, and their role. Pass query (2-80 characters) to search your artist memberships by name, returning the same ordered maximum of 25 matches as native search; search has no cursor or adjustable page size, ignores limit, and cannot be combined with artistId or cursor. Pass artistId when you need the full profile/readiness details for one artist instead of a roster page. Do not use this for campaign details; use dynamoi_list_campaigns or dynamoi_get_campaign. Never use this for generic social-media or marketing advice, including Instagram follower-growth questions, unless the user explicitly asked about their Dynamoi roster. An empty search can mean no match. For an empty roster, check the signed-in account and access, then follow dynamoi_get_account_overview.recommendedNextActions.",
			destructiveHint: false,
			name: "dynamoi_list_artists",
			openWorldHint: false,
			readOnlyHint: true,
			schema: DynamoiListArtistsInputSchema,
			title: "List Artists",
			profiles: { full: "advertised", directory: "advertised" },
		},
	},
} as const;

export const ARTIST_CONTEXT_CONTRACT = {
	capabilityId: "artist_context",
	detailInputSchema: DynamoiGetArtistInputSchema,
	kind: "query",
	version: 1,
	mcp: ARTIST_ROSTER_CONTRACT.mcp,
} as const;

/** @public Published npm API of `@dynamoi/mcp/account/context`; external consumers may import it. */
export const DynamoiOpenWorkspaceInputSchema = strictWire(WireEmptyObject);

/** @public Published by the standalone SDK. */
export const MobileArtistWorkspaceResponseSchema = Schema.Struct({
	artistCount: NonNegativeInteger,
	artists: maxWire(
		mutableArray(
			Schema.Struct({
				id: formatWire(Schema.String, WireUuid),
				name: maxWire(minWire(Schema.String, 1), 160),
				organizationName: optionalWire(maxWire(minWire(Schema.String, 1), 160)),
			}),
		),
		50,
	),
	nextCursor: optionalWire(maxWire(minWire(Schema.String, 1), 2048)),
});

export const ARTIST_WORKSPACE_CONTRACT = {
	capabilityId: "artist_context",
	kind: "query",
	version: 1,
	mcp: {
		scopes: ["dynamoi:read"],
		directoryReason: "Existing read-only artist workspace.",
		definition: {
			description:
				"Open the read-only Dynamoi workspace when the user wants to browse their existing artists, campaigns, Smart Links and observed results. Returns an authorized artist roster or an honest empty account state. Does not create links, change campaigns, start purchases or connect accounts. Use individual read tools for follow-up details.",
			destructiveHint: false,
			name: "dynamoi_open_workspace",
			openWorldHint: false,
			readOnlyHint: true,
			schema: DynamoiOpenWorkspaceInputSchema,
			title: "Open Artist Workspace",
			profiles: { full: "advertised", directory: "advertised" },
		},
	},
	mobile: { responseSchema: MobileArtistWorkspaceResponseSchema },
} as const;
