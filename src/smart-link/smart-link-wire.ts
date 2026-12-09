// Generated from packages/application-api-contract/src/public-wire/smart-link/smart-link-wire.ts. Do not edit.
import {
	enumWire,
	nullableWire,
	WireIsoDateTime,
	WireUuid,
	extendWire,
	maxWire,
	minWire,
	optionalWire,
	strictWire,
	superRefineWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import { SmartLinkSearchQuerySchema } from "./list-native.js";
import { ToolFormatSchema } from "../account/mcp.js";
import { SMART_LINK_ANALYTICS_CONTRACT } from "../insights/smart-link-analytics.js";
import { BulkSmartLinkRequestSchema } from "./intake-native.js";

const ClientRequestIdSchema = optionalWire(formatWire(Schema.String, WireUuid));

const RequiredClientRequestIdSchema = formatWire(Schema.String, WireUuid);

const UserIntentSummarySchema = optionalWire(
	maxWire(trimWire(Schema.String), 500),
);

export const SmartLinkStatusFiltersSchema = {
	claimStatus: optionalWire(
		enumWire([
			"auto_approved",
			"pending_ops_review",
			"verification_deferred",
			"approved_by_ops",
			"rejected",
		]),
	),
	publishState: optionalWire(enumWire(["published", "unpublished"])),
	renderState: optionalWire(
		enumWire(["queued", "rendering", "rendered", "failed"]),
	),
} as const;

export const SmartLinkThemeSchema = enumWire([
	"classic",
	"brutalist",
	"aurora",
	"cinematic",
]);

export const DynamoiCreateSmartLinkFromSpotifyInputSchema = strictWire(
	Schema.Struct({
		artistId: formatWire(Schema.String, WireUuid),
		clientRequestId: optionalWire(RequiredClientRequestIdSchema),
		customDescription: optionalWire(maxWire(trimWire(Schema.String), 500)),
		format: optionalWire(ToolFormatSchema),
		spotifyUrl: maxWire(minWire(trimWire(Schema.String), 1), 500),
		userIntentSummary: UserIntentSummarySchema,
	}),
);

export const DynamoiCreateSmartLinksFromSpotifyArtistInputSchema = strictWire(
	extendWire(BulkSmartLinkRequestSchema, {
		format: optionalWire(ToolFormatSchema),
		userIntentSummary: UserIntentSummarySchema,
	}),
);

export const DynamoiListSmartLinksInputSchema = strictWire(
	Schema.Struct({
		artistId: formatWire(Schema.String, WireUuid),
		cursor: optionalWire(Schema.String),
		format: optionalWire(ToolFormatSchema),
		limit: optionalWire(
			maxWire(minWire(Schema.Finite.check(Schema.isInt()), 1), 50),
		),
		query: optionalWire(SmartLinkSearchQuerySchema),
		...SmartLinkStatusFiltersSchema,
	}),
);

export const DynamoiGetSmartLinkInputSchema =
	SMART_LINK_ANALYTICS_CONTRACT.mcp.definition.schema;

export const DynamoiGetSmartLinkArtistSettingsInputSchema = strictWire(
	Schema.Struct({
		artistId: formatWire(Schema.String, WireUuid),
		format: optionalWire(ToolFormatSchema),
	}),
);

export const SmartLinkTrackingInputFields = {
	googleAdsConversionId: optionalWire(
		nullableWire(maxWire(trimWire(Schema.String), 32)),
	),
	googleAdsConversionLabel: optionalWire(
		nullableWire(maxWire(trimWire(Schema.String), 64)),
	),
	googleAdsPageViewConversionLabel: optionalWire(
		nullableWire(maxWire(trimWire(Schema.String), 64)),
	),
	metaPixelId: optionalWire(nullableWire(maxWire(trimWire(Schema.String), 32))),
	tiktokPixelId: optionalWire(
		nullableWire(maxWire(trimWire(Schema.String), 32)),
	),
};

export const DynamoiUpdateSmartLinkInputSchema = superRefineWire(
	strictWire(
		Schema.Struct({
			action: enumWire(["update_description", "update_artist_settings"]),
			artistId: optionalWire(formatWire(Schema.String, WireUuid)),
			clientRequestId: ClientRequestIdSchema,
			customDescription: optionalWire(
				nullableWire(maxWire(Schema.String, 500)),
			),
			expectedUpdatedAt: optionalWire(
				formatWire(Schema.String, WireIsoDateTime()),
			),
			...SmartLinkTrackingInputFields,
			playLinkId: optionalWire(formatWire(Schema.String, WireUuid)),
			theme: optionalWire(SmartLinkThemeSchema),
			userIntentSummary: UserIntentSummarySchema,
		}),
	),
	(data, ctx) => {
		if (
			data.action === "update_description" &&
			data.customDescription === undefined
		) {
			ctx.addIssue({
				code: "custom",
				message:
					"customDescription is required when action is update_description",
				path: ["customDescription"],
			});
		}
		if (data.action !== "update_artist_settings" && !data.playLinkId) {
			ctx.addIssue({
				code: "custom",
				message: "playLinkId is required when action is update_description",
				path: ["playLinkId"],
			});
		}
		if (data.action === "update_artist_settings") {
			if (!data.artistId) {
				ctx.addIssue({
					code: "custom",
					message: "artistId is required when action is update_artist_settings",
					path: ["artistId"],
				});
			}
			if (
				data.theme === undefined &&
				data.metaPixelId === undefined &&
				data.tiktokPixelId === undefined &&
				data.googleAdsConversionLabel === undefined &&
				data.googleAdsPageViewConversionLabel === undefined &&
				data.googleAdsConversionId === undefined
			) {
				ctx.addIssue({
					code: "custom",
					message: "Provide at least one setting to update",
					path: ["theme"],
				});
			}
		}
		if (data.action !== "update_artist_settings") {
			for (const field of [
				"artistId",
				"googleAdsConversionId",
				"googleAdsConversionLabel",
				"googleAdsPageViewConversionLabel",
				"metaPixelId",
				"theme",
				"tiktokPixelId",
			] as const) {
				if (data[field] !== undefined) {
					ctx.addIssue({
						code: "custom",
						message: `${field} is only valid for update_artist_settings`,
						path: [field],
					});
				}
			}
		}
	},
);

export const DynamoiUpdateSmartLinkArtistSettingsInputSchema = superRefineWire(
	strictWire(
		Schema.Struct({
			artistId: formatWire(Schema.String, WireUuid),
			clientRequestId: ClientRequestIdSchema,
			...SmartLinkTrackingInputFields,
			theme: optionalWire(SmartLinkThemeSchema),
			userIntentSummary: UserIntentSummarySchema,
		}),
	),
	(data, ctx) => {
		if (
			data.theme === undefined &&
			data.metaPixelId === undefined &&
			data.tiktokPixelId === undefined &&
			data.googleAdsConversionLabel === undefined &&
			data.googleAdsPageViewConversionLabel === undefined &&
			data.googleAdsConversionId === undefined
		) {
			ctx.addIssue({
				code: "custom",
				message: "Provide at least one setting to update",
				path: ["theme"],
			});
		}
	},
);

export const DynamoiUpdateSmartLinkDescriptionInputSchema = strictWire(
	Schema.Struct({
		clientRequestId: ClientRequestIdSchema,
		customDescription: nullableWire(maxWire(Schema.String, 500)),
		expectedUpdatedAt: optionalWire(
			formatWire(Schema.String, WireIsoDateTime()),
		),
		playLinkId: formatWire(Schema.String, WireUuid),
		userIntentSummary: UserIntentSummarySchema,
	}),
);

export const ArtistHubSettingsShape = {
	hubDescription: optionalWire(nullableWire(maxWire(Schema.String, 500))),
	profileLinks: optionalWire(
		maxWire(
			Schema.mutable(
				Schema.Array(
					strictWire(
						Schema.Struct({
							isHidden: Schema.Boolean,
							service: enumWire([
								"spotify",
								"applemusic",
								"youtube",
								"instagram",
								"facebook",
								"tiktok",
								"soundcloud",
								"bandcamp",
								"deezer",
								"tidal",
								"boomplay",
								"audiomack",
							]),
							url: nullableWire(maxWire(Schema.String, 1024)),
						}),
					),
				),
			),
			12,
		),
	),
	servicePriority: optionalWire(
		maxWire(Schema.mutable(Schema.Array(maxWire(Schema.String, 32))), 4),
	),
	servicePriorityMode: optionalWire(enumWire(["country", "fixed"])),
} as const;

const ArtistStudioSettingsHandlerInputSchema = superRefineWire(
	strictWire(
		Schema.Struct({
			artistId: formatWire(Schema.String, WireUuid),
			clientRequestId: ClientRequestIdSchema,
			expectedVersion: optionalWire(maxWire(minWire(Schema.String, 1), 128)),
			...SmartLinkTrackingInputFields,
			...ArtistHubSettingsShape,
			theme: optionalWire(SmartLinkThemeSchema),
			userIntentSummary: UserIntentSummarySchema,
		}),
	),
	(data, ctx) => {
		if (
			data.theme === undefined &&
			data.metaPixelId === undefined &&
			data.tiktokPixelId === undefined &&
			data.googleAdsConversionLabel === undefined &&
			data.googleAdsPageViewConversionLabel === undefined &&
			data.googleAdsConversionId === undefined &&
			data.hubDescription === undefined &&
			data.profileLinks === undefined &&
			data.servicePriority === undefined &&
			data.servicePriorityMode === undefined
		) {
			ctx.addIssue({
				code: "custom",
				message: "Provide at least one setting to update",
				path: ["theme"],
			});
		}
	},
);

export const DynamoiUpdateSmartLinkArtistHubSettingsInputSchema =
	ArtistStudioSettingsHandlerInputSchema;

export const DynamoiUpdateSmartLinkReleaseSettingsInputSchema = superRefineWire(
	strictWire(
		Schema.Struct({
			clientRequestId: ClientRequestIdSchema,
			customDescription: optionalWire(
				nullableWire(maxWire(Schema.String, 500)),
			),
			expectedUpdatedAt: optionalWire(
				formatWire(Schema.String, WireIsoDateTime()),
			),
			expectedVersion: optionalWire(maxWire(minWire(Schema.String, 1), 128)),
			playLinkId: formatWire(Schema.String, WireUuid),
			serviceOverrides: optionalWire(
				maxWire(
					Schema.mutable(
						Schema.Array(
							strictWire(
								Schema.Struct({
									hidden: Schema.Boolean,
									service: maxWire(Schema.String, 32),
									url: nullableWire(maxWire(Schema.String, 1024)),
								}),
							),
						),
					),
					15,
				),
			),
			userIntentSummary: UserIntentSummarySchema,
			youtubeUrl: optionalWire(nullableWire(maxWire(Schema.String, 512))),
		}),
	),
	(data, ctx) => {
		if (
			data.customDescription === undefined &&
			data.youtubeUrl === undefined &&
			data.serviceOverrides === undefined
		) {
			ctx.addIssue({
				code: "custom",
				message: "Provide at least one release setting to update",
				path: ["customDescription"],
			});
		}
	},
);

export const CREATE_SMART_LINK_FROM_SPOTIFY_DEFINITION = {
	description:
		"Use this for \"make a link for my song\" or a release or link-in-bio page for a new single. Use this when the user wants to create one free Dynamoi Smart Link from a Spotify album or track URL/URI, or a single starter release from a Spotify artist URL. For full-catalog artist imports or artist hub requests, prefer dynamoi_create_smart_links_from_spotify_artist. Smart Links are free to create and manage and publish automatically unless disabled in artist settings or subject to a takedown. This does not create a paid ad campaign. Spotify playlist URLs are not supported today. This is also how to add a release missing from an artist's imported catalog: the user pastes that release's exact Spotify album, single, or EP URL. If the Smart Link already exists, return the existing link instead of creating a duplicate; if customDescription is provided, update that Smart Link's public description. In the final answer, lead with the public URL and do not expose internal IDs unless asked.",
	destructiveHint: true,
	idempotentHint: true,
	name: "dynamoi_create_smart_link_from_spotify",
	openWorldHint: true,
	profiles: { directory: "advertised", full: "advertised" },
	readOnlyHint: false,
	schema: DynamoiCreateSmartLinkFromSpotifyInputSchema,
	title: "Create Free Smart Link from Spotify",
} as const;

export const CREATE_SMART_LINKS_FROM_SPOTIFY_ARTIST_DEFINITION = {
	description:
		"Preview at most 25 Spotify album/single Smart Links, then show the exact count, titles and existing/new counts to the user. Creation requires a separate confirmed call with phase=confirm, the returned previewId and confirmedCount matching count. Preview creates no artist or Smart Links. Omit artistId to create the first artist only after confirmation. The target list is frozen; one confirmation never starts an unbounded catalog job. A nextOffset requires a new preview and confirmation. Retain the exact original request and clientRequestId for replay, including the original short URL. Replays observe the saved plan before URL resolution. First-artist previews include the reviewed workspace and confirmation cannot choose another. Only settlement=expired_before_execution proves an expired preview started no catalog writes; a generic conflict, timeout or local expiry does not. An in-progress or ambiguous result retains its key and never starts another write. Smart Links are free and publish automatically unless disabled in artist settings or subject to a takedown. Lead with public URLs; this does not create a paid campaign.",
	destructiveHint: true,
	idempotentHint: true,
	name: "dynamoi_create_smart_links_from_spotify_artist",
	openWorldHint: true,
	profiles: { directory: "advertised", full: "advertised" },
	readOnlyHint: false,
	schema: DynamoiCreateSmartLinksFromSpotifyArtistInputSchema,
	title: "Create Free Smart Links for Spotify Artist",
} as const;

export const LIST_SMART_LINKS_DEFINITION = {
	description:
		"Use this when the user wants to list free Smart Links for one artist, including release title, public URL, publish state, claim state, render state, and theme. Do not use this for paid campaign lists; use dynamoi_list_campaigns for campaigns. In the final answer, show public URLs and avoid internal IDs unless asked. If empty for an artist with connected Spotify, suggest dynamoi_create_smart_links_from_spotify_artist for catalog import or dynamoi_create_smart_link_from_spotify for one release instead of stopping at 'no Smart Links yet'.",
	destructiveHint: false,
	name: "dynamoi_list_smart_links",
	openWorldHint: false,
	profiles: { directory: "advertised", full: "advertised" },
	readOnlyHint: true,
	schema: DynamoiListSmartLinksInputSchema,
	title: "List Smart Links",
} as const;

export const UPDATE_SMART_LINK_DEFINITION = {
	description:
		"Use this when the user wants to change one Smart Link's public description or update artist-level Smart Link theme/pixel settings. Set action to update_description or update_artist_settings. Public availability requires both artist-wide availability and per-release publication; this tool does not publish or unpublish individual links. Theme-only updates switch instantly; description or pixel changes may queue background rendering.",
	destructiveHint: true,
	idempotentHint: true,
	name: "dynamoi_update_smart_link",
	openWorldHint: true,
	profiles: { directory: "advertised", full: "advertised" },
	readOnlyHint: false,
	schema: DynamoiUpdateSmartLinkInputSchema,
	title: "Update Smart Link",
} as const;

export const UPDATE_SMART_LINK_DESCRIPTION_DEFINITION = {
	description:
		"Use this when the user wants to update one Smart Link's public description. This tool only changes that link's description; it cannot change artist-level theme or pixel settings and does not publish or unpublish links. Confirm the requested description before calling. A description change may queue background rendering.",
	destructiveHint: true,
	idempotentHint: true,
	name: "dynamoi_update_smart_link_description",
	openWorldHint: true,
	profiles: { directory: "advertised", full: "excluded" },
	readOnlyHint: false,
	schema: DynamoiUpdateSmartLinkDescriptionInputSchema,
	title: "Update Smart Link Description",
} as const;

export const UPDATE_SMART_LINK_ARTIST_SETTINGS_DEFINITION = {
	description:
		"Use this when the user wants to change artist-level Smart Link theme or validated pixel settings. This tool only changes artist settings; it cannot change a link description or publish or unpublish links. Confirm the requested settings before calling. Theme-only changes switch instantly; pixel changes may queue background rendering.",
	destructiveHint: true,
	idempotentHint: true,
	name: "dynamoi_update_smart_link_artist_settings",
	openWorldHint: true,
	profiles: { directory: "advertised", full: "excluded" },
	readOnlyHint: false,
	schema: DynamoiUpdateSmartLinkArtistSettingsInputSchema,
	title: "Update Smart Link Artist Settings",
} as const;

export const UPDATE_SMART_LINK_ARTIST_HUB_SETTINGS_DEFINITION = {
	description:
		"Use this when the user wants to change artist Smart Link theme, pixels, introduction, official profile links or service order. Pass the read artistHub.version as expectedVersion. Omitted fields preserve stored values; null explicitly clears supported fields. Confirm the requested settings before calling. The result includes the saved artistHub readback. If the theme applies but other changes are refused, reload with dynamoi_get_smart_link (artistId, includeArtistSettings=true) before retrying.",
	destructiveHint: true,
	idempotentHint: true,
	name: "dynamoi_update_smart_link_artist_hub_settings",
	openWorldHint: true,
	profiles: { directory: "advertised", full: "advertised" },
	readOnlyHint: false,
	schema: DynamoiUpdateSmartLinkArtistHubSettingsInputSchema,
	title: "Update Smart Link Artist Hub Settings",
} as const;

export const UPDATE_SMART_LINK_RELEASE_SETTINGS_DEFINITION = {
	description:
		"Use this when the user wants to change one Smart Link's release video or catalog destination visibility. Pass the read version as expectedVersion. Set any of customDescription, youtubeUrl or serviceOverrides; omitted fields preserve stored values and null explicitly clears supported fields. Public availability requires both artist-wide availability and per-release publication; this tool does not publish or unpublish individual links. Confirm the requested settings before calling. The result includes the saved releaseSettings readback; after an ambiguous failure, read it with dynamoi_get_smart_link (playLinkId; see releaseSettings) before retrying. A description or video change may queue background rendering.",
	destructiveHint: true,
	idempotentHint: true,
	name: "dynamoi_update_smart_link_release_settings",
	openWorldHint: true,
	profiles: { directory: "advertised", full: "advertised" },
	readOnlyHint: false,
	schema: DynamoiUpdateSmartLinkReleaseSettingsInputSchema,
	title: "Update Smart Link Release Settings",
} as const;
