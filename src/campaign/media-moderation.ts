// @generated from shared public contracts. Do not edit.
import { strictStruct, mutableArray } from "../wire-collections.js";
import {
	enumWire,
	nullableWire,
	WireUuid,
	extendWire,
	maxWire,
	minWire,
	omitWire,
	optionalWire,
	strictWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

/** @public Shared with the standalone SDK projection. */
export const DynamoiListMediaAssetsInputSchema = strictStruct({
	artistId: formatWire(Schema.String, WireUuid),
	cursor: optionalWire(Schema.String),
	format: optionalWire(enumWire(["json", "summary"])),
	includeUrls: optionalWire(Schema.Boolean),
	limit: optionalWire(
		maxWire(minWire(Schema.Finite.check(Schema.isInt()), 1), 50),
	),
});

/** @public Published by the standalone SDK. */
export const MediaModerationQuerySchema = omitWire(
	DynamoiListMediaAssetsInputSchema,
	{ artistId: true, format: true },
);

/** @public Published by the standalone SDK. */
export const MediaModerationInputSchema = strictWire(
	extendWire(MediaModerationQuerySchema, {
		artistId: formatWire(Schema.String, WireUuid),
	}),
);

/** @public Published by the standalone SDK. */
export const MediaModerationReceiptSchema = Schema.Struct({
	assetId: Schema.String,
	fileType: nullableWire(Schema.String),
	provider: nullableWire(
		enumWire([
			"GOOGLE_VISION_SAFESEARCH",
			"GOOGLE_VIDEO_INTELLIGENCE_EXPLICIT",
			"MANUAL_ADMIN",
			"SPECIALIST_HASH_PROVIDER",
		]),
	),
	status: enumWire([
		"NOT_REQUIRED",
		"PENDING",
		"SCANNING",
		"APPROVED",
		"NEEDS_REVIEW",
		"BLOCKED",
		"SCAN_FAILED",
		"PROVIDER_UNAVAILABLE",
	]),
	verdict: nullableWire(enumWire(["APPROVED", "NEEDS_REVIEW", "BLOCKED"])),
	riskLevel: nullableWire(
		enumWire(["NONE", "LOW", "MEDIUM", "HIGH", "SEVERE"]),
	),
	reasonCodes: mutableArray(Schema.String),
	scannedAt: nullableWire(Schema.String),
	attemptCount: Schema.Finite,
	errorCode: nullableWire(Schema.String),
	errorMessage: nullableWire(Schema.String),
	summary: Schema.Null,
});

/** @public Published by the standalone SDK. */
export const MediaModerationAssetSchema = Schema.Struct({
	id: Schema.String,
	createdAt: Schema.String,
	fileName: Schema.String,
	fileType: Schema.String,
	width: optionalWire(Schema.Finite),
	height: optionalWire(Schema.Finite),
	aspectRatio: optionalWire(Schema.String),
	moderation: MediaModerationReceiptSchema,
	url: optionalWire(Schema.String),
	thumbnailUrl: optionalWire(Schema.String),
});

export const MediaModerationResponseSchema = Schema.Struct({
	assets: mutableArray(MediaModerationAssetSchema),
	nextCursor: optionalWire(Schema.String),
});

export const MEDIA_MODERATION_READ_CONTRACT = {
	capabilityId: "campaign_media_moderation",
	kind: "query",
	version: 1,
	mcp: {
		definition: {
			description:
				"Read complete campaign media-moderation receipts for an authorized artist, with provider, status, scan time, risk and errors. Viewer access. Default page size 20, maximum 50; pass the opaque nextCursor for the next page. Approved public URLs are returned only when includeUrls=true. Read-only; never scans, overrides, selects or launches media.",
			destructiveHint: false,
			name: "dynamoi_read_media_moderation",
			openWorldHint: false,
			readOnlyHint: true,
			schema: MediaModerationInputSchema,
			title: "Read Media Moderation Receipts",
			profiles: { full: "advertised", directory: "excluded" },
		},
		scopes: ["dynamoi:read"],
		directoryReason:
			"Full-only complete receipt read; installed directory list-media-assets tool is unchanged.",
	},
	mobile: { responseSchema: MediaModerationResponseSchema },
} as const;
