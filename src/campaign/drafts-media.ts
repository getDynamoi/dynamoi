// @generated from shared public contracts. Do not edit.
import {
	enumWire,
	WireUuid,
	optionalWire,
	strictWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import { SMART_CAMPAIGN_CREATIVE_TOOL_DEFINITION } from "./creative-agent-wire.js";
import { MobileCampaignDraftResponseSchema } from "./draft-reopen-wire.js";
import {
	MobileMediaCatalogQuerySchema,
	MobileMediaCatalogResponseSchema,
} from "./media-catalog-wire.js";
import {
	R2MultipartInitResponseSchema as MobileMediaUploadStartResponseSchema,
	MobileMediaUploadStatusResponseSchema,
	R2MultipartUploadedCompleteResponseSchema as MobileMediaUploadCompleteResponseSchema,
	MobileMediaUploadAbortResponseSchema,
} from "./media-upload.js";

const DRAFT_MEDIA_READ_TOOL = {
	name: "dynamoi_read_campaign_draft_media",
	title: "Inspect a draft and its media",
	description:
		"Reopen an owned Smart Campaign draft with action=read_draft and campaignId. Returns its summary, current revision and reached step projections. Use action=read_media_catalog with mediaCatalog={source:uploads|facebook|instagram,limit:1..25,after?:nextCursor} for the native media chooser. Only authorized editors can use these setup reads. No draft, selection or campaign changes. Uploaded URLs stay hidden unless moderation approves them.",
	schema: strictWire(
		Schema.Struct({
			action: enumWire(["read_draft", "read_media_catalog"]),
			artistId: WireUuid,
			campaignId: optionalWire(WireUuid),
			mediaCatalog: optionalWire(MobileMediaCatalogQuerySchema),
		}),
	),
	profiles: { directory: "excluded", full: "advertised" },
	readOnlyHint: true,
	destructiveHint: false,
	openWorldHint: false,
} as const;

export const DRAFT_REOPEN_CONTRACT = {
	capabilityId: "native_drafts_media",
	kind: "query",
	version: 1,
	mcp: {
		action: "read_draft",
		definition: DRAFT_MEDIA_READ_TOOL,
		scopes: ["dynamoi:read"],
		directoryReason:
			"Full-only native setup projections; no directory submission or existing definition change.",
	},
	mobile: { responseSchema: MobileCampaignDraftResponseSchema },
} as const;

export const MEDIA_CATALOG_CONTRACT = {
	capabilityId: "native_drafts_media",
	kind: "query",
	version: 1,
	mcp: {
		action: "read_media_catalog",
		definition: DRAFT_MEDIA_READ_TOOL,
		scopes: ["dynamoi:read"],
		directoryReason:
			"Full-only native setup projections; no directory submission or existing definition change.",
	},
	mobile: { responseSchema: MobileMediaCatalogResponseSchema },
} as const;

/** @public Published by the standalone SDK. */
export const MEDIA_UPLOAD_START_CONTRACT = {
	capabilityId: "native_drafts_media",
	kind: "command",
	version: 1,
	mcp: {
		action: "start_media_upload",
		definition: SMART_CAMPAIGN_CREATIVE_TOOL_DEFINITION,
		scopes: ["dynamoi:read", "dynamoi:campaign.write"],
		directoryReason:
			"Existing reviewed creative tool; private upload lifecycle never submits a campaign.",
	},
	mobile: { responseSchema: MobileMediaUploadStartResponseSchema },
} as const;

/** @public Published by the standalone SDK. */
export const MEDIA_UPLOAD_STATUS_CONTRACT = {
	capabilityId: "native_drafts_media",
	kind: "command",
	version: 1,
	mcp: {
		action: "media_upload_status",
		definition: SMART_CAMPAIGN_CREATIVE_TOOL_DEFINITION,
		scopes: ["dynamoi:read", "dynamoi:campaign.write"],
		directoryReason:
			"Existing reviewed creative tool; private upload lifecycle never submits a campaign.",
	},
	mobile: { responseSchema: MobileMediaUploadStatusResponseSchema },
} as const;

/** @public Published by the standalone SDK. */
export const MEDIA_UPLOAD_COMPLETE_CONTRACT = {
	capabilityId: "native_drafts_media",
	kind: "command",
	version: 1,
	mcp: {
		action: "complete_media_upload",
		definition: SMART_CAMPAIGN_CREATIVE_TOOL_DEFINITION,
		scopes: ["dynamoi:read", "dynamoi:campaign.write"],
		directoryReason:
			"Existing reviewed creative tool; private upload lifecycle never submits a campaign.",
	},
	mobile: { responseSchema: MobileMediaUploadCompleteResponseSchema },
} as const;

/** @public Published by the standalone SDK. */
export const MEDIA_UPLOAD_ABORT_CONTRACT = {
	capabilityId: "native_drafts_media",
	kind: "command",
	version: 1,
	mcp: {
		action: "abort_media_upload",
		definition: SMART_CAMPAIGN_CREATIVE_TOOL_DEFINITION,
		scopes: ["dynamoi:read", "dynamoi:campaign.write"],
		directoryReason:
			"Existing reviewed creative tool; private upload lifecycle never submits a campaign.",
	},
	mobile: { responseSchema: MobileMediaUploadAbortResponseSchema },
} as const;
