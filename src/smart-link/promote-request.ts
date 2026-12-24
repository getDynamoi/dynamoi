// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import {
	enumWire,
	nullableWire,
	WireUuid,
	maxWire,
	minWire,
	optionalWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import { CatalogPlanFields } from "./intake-native.js";
import {
	SmartLinkMcpTrackingInputFields,
	SmartLinkTrackingInputFields,
} from "./smart-link-wire.js";

/** @public Published by the standalone SDK. */
export const DynamoiSmartLinkControlsInputSchema = strictStruct({
	...CatalogPlanFields,
	action: enumWire([
		"sync_catalog",
		"set_availability",
		"update_tracking",
		"promote_request",
	]),
	artistId: formatWire(Schema.String, WireUuid),
	clientRequestId: optionalWire(formatWire(Schema.String, WireUuid)),
	confirm: optionalWire(Schema.Boolean),
	expectedVersion: optionalWire(maxWire(minWire(Schema.String, 1), 128)),
	isEnabled: optionalWire(Schema.Boolean),
	googleAdsConversionLabel:
		SmartLinkTrackingInputFields.googleAdsConversionLabel,
	googleAdsPageViewConversionLabel:
		SmartLinkTrackingInputFields.googleAdsPageViewConversionLabel,
	googleAdsSendTo: SmartLinkMcpTrackingInputFields.googleAdsSendTo,
	ga4MeasurementId: SmartLinkTrackingInputFields.ga4MeasurementId,
	snapPixelId: SmartLinkTrackingInputFields.snapPixelId,
	xPixelId: SmartLinkMcpTrackingInputFields.xPixelId,
	xConversionEventId: SmartLinkMcpTrackingInputFields.xConversionEventId,
	spotifyPixelId: SmartLinkTrackingInputFields.spotifyPixelId,
	redditPixelId: SmartLinkTrackingInputFields.redditPixelId,
	googleAdsSaveConversionLabel:
		SmartLinkMcpTrackingInputFields.googleAdsSaveConversionLabel,
	xSaveEventId: SmartLinkMcpTrackingInputFields.xSaveEventId,
	platform: optionalWire(nullableWire(enumWire(["ios", "android"]))),
	playLinkId: optionalWire(minWire(trimWire(Schema.String), 1)),
	tracking: optionalWire(
		strictStruct({
			googleAdsConversionId: nullableWire(maxWire(trimWire(Schema.String), 32)),
			metaPixelId: nullableWire(maxWire(trimWire(Schema.String), 32)),
			tiktokPixelId: nullableWire(maxWire(trimWire(Schema.String), 32)),
		}),
	),
});

export const SMART_LINK_PROMOTE_CONTRACT = {
	mcp: {
		action: "promote_request",
		definition: {
			description:
				"Manage which Smart Links are live, sync the catalog, replace tracking IDs or record interest in promotion. Recording interest does not start ads. Confirm the requested change first. Before disabling, preview which artist hub and release Smart Links go offline, then send confirm: true after the user confirms. Tracking requires the Google Ads, Meta and TikTok IDs (null clears); other pixel fields are optional (omit to keep, null to clear). For a Google Ads snippet, set googleAdsSendTo and pass null for tracking.googleAdsConversionId. Forward expectedVersion from artistHub.version. Availability is unversioned. Catalog sync previews at most 25 frozen links. Show the exact count and titles, then repeat the original limit/offset with phase=confirm, previewId and matching confirmedCount. No background catalog continuation is started; another batch requires a new preview and confirmation. Promote request requires playLinkId; it only records the native platform analytics event, sends no message and starts no paid work. Omitted platform uses the native default (iOS).",
			destructiveHint: true,
			idempotentHint: false,
			name: "dynamoi_smart_link_controls",
			openWorldHint: true,
			profiles: { directory: "advertised", full: "advertised" },
			readOnlyHint: false,
			schema: DynamoiSmartLinkControlsInputSchema,
			title: "Manage Smart Link availability and tracking",
		},
		directoryReason: "Existing advertised Smart Link control action.",
		scopes: ["dynamoi:read", "dynamoi:smart_links.write"],
	},
} as const;
