// @generated from shared public contracts. Do not edit.
import { strictStruct, mutableArray } from "../wire-collections.js";
import { NonNegativeInteger, PositiveInteger } from "../integer-wire.js";
import {
	enumWire,
	nullableWire,
	recordWire,
	WireIsoDate,
	WireIsoDateTime,
	WireUrl,
	WireUuid,
	WireUuidV4,
	defaultWire,
	extendWire,
	lengthWire,
	maxWire,
	minWire,
	omitWire,
	optionalWire,
	partialWire,
	pickWire,
	refineWire,
	trimWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import { CAMPAIGN_LIMITS } from "../campaign-limits.js";

const CAMPAIGN_CREATIVE_SELECTION_LIMIT =
	CAMPAIGN_LIMITS.CAMPAIGN_CREATIVE_SELECTION_LIMIT;

const MAX_SOURCE_AUDIO_BYTES = CAMPAIGN_LIMITS.MAX_SOURCE_AUDIO_BYTES;

const MAX_SOURCE_AUDIO_MIB = CAMPAIGN_LIMITS.MAX_SOURCE_AUDIO_MIB;

/** @public Published by the standalone SDK. */
export const UploadedSelectionSchema = strictStruct({
	fileName: defaultWire(Schema.String, ""),
	fileSize: defaultWire(NonNegativeInteger, 0),
	fileType: defaultWire(Schema.String, ""),
	id: defaultWire(Schema.String, ""),
	mediaAssetId: WireUuid,
});

export const CreativeSelectionSchema = strictStruct({
	campaignId: WireUuid,
	expectedUpdatedAt: WireIsoDateTime(),
	replaceAllSources: optionalWire(Schema.Boolean),
	selectedCreativeIds: optionalWire(
		maxWire(
			minWire(mutableArray(WireUuid), 1),
			CAMPAIGN_CREATIVE_SELECTION_LIMIT,
		),
	),
	selectedSocialPosts: optionalWire(
		maxWire(
			mutableArray(maxWire(minWire(Schema.String, 1), 200)),
			CAMPAIGN_CREATIVE_SELECTION_LIMIT,
		),
	),
	source: optionalWire(enumWire(["generate", "posts", "upload"])),
	uploadedAssets: optionalWire(
		maxWire(
			mutableArray(UploadedSelectionSchema),
			CAMPAIGN_CREATIVE_SELECTION_LIMIT,
		),
	),
});

export const CreativeGenerationSchema = pickWire(CreativeSelectionSchema, {
	campaignId: true,
	expectedUpdatedAt: true,
});

export const SourceAudioUploadStatusSchema = extendWire(
	CreativeGenerationSchema,
	{
		uploadId: minWire(Schema.String, 1),
		uploadSessionId: WireUuid,
	},
);

export const SourceAudioUploadSchema = strictStruct({
	campaignId: WireUuid,
	expectedUpdatedAt: WireIsoDateTime(),
	fileSizeBytes: maxWire(PositiveInteger, MAX_SOURCE_AUDIO_BYTES),
	hookSeconds: maxWire(mutableArray(NonNegativeInteger), 2),
	trackDurationSeconds: Schema.Finite.check(Schema.isGreaterThan(0)),
});

export const SourceAudioImportSchema = extendWire(
	omitWire(SourceAudioUploadSchema, {
		fileSizeBytes: true,
	}),
	{ url: maxWire(Schema.String, 8192) },
);

export const SourceAudioUploadCompleteSchema = extendWire(
	SourceAudioUploadSchema,
	{
		parts: maxWire(
			minWire(
				mutableArray(
					strictStruct({
						etag: maxWire(minWire(Schema.String, 1), 200),
						partNumber: maxWire(
							minWire(Schema.Finite.check(Schema.isInt()), 1),
							10000,
						),
					}),
				),
				1,
			),
			10000,
		),
		uploadId: maxWire(minWire(Schema.String, 1), 2048),
		uploadSessionId: WireUuid,
	},
);

export const SmartCampaignCreativeInputSchema = refineWire(
	strictStruct({
		action: enumWire([
			"save_setup",
			"read_budget",
			"save_budget",
			"read",
			"read_location",
			"save_location",
			"start_generation",
			"retry_generation",
			"clear_generation",
			"source_audio_upload_status",
			"abort_source_audio_upload",
			"select",
			"import_source_audio",
			"start_source_audio_upload",
			"complete_source_audio_upload",
			"start_media_upload",
			"media_upload_status",
			"complete_media_upload",
			"abort_media_upload",
		]).annotate({
			description:
				"Read progress, budget or targeting before editing. Get approval before saving, generating, uploading or replacing anything. Draft edits never launch ads.",
		}),
		artistId: WireUuid,
		budgetSave: optionalWire(
			extendWire(CreativeGenerationSchema, {
				budgetAmountCents: PositiveInteger,
				budgetAmountMinor: optionalWire(PositiveInteger),
				budgetType: enumWire(["DAILY", "TOTAL"]),
				currency: optionalWire(lengthWire(Schema.String, 3)),
				endDate: nullableWire(WireIsoDate),
			}),
		),
		catalog: optionalWire(
			strictStruct({
				after: optionalWire(maxWire(minWire(Schema.String, 1), 2048)),
				limit: defaultWire(
					maxWire(minWire(Schema.Finite.check(Schema.isInt()), 1), 25),
					10,
				),
				source: enumWire(["facebook", "instagram"]),
			}),
		),
		locationSave: optionalWire(
			extendWire(CreativeGenerationSchema, {
				targeting: Schema.Union([
					strictStruct({ mode: Schema.Literal("WORLDWIDE") }),
					strictStruct({
						countryCodes: maxWire(
							minWire(mutableArray(lengthWire(trimWire(Schema.String), 2)), 1),
							250,
						),
						mode: Schema.Literal("INCLUDE"),
					}),
				]),
			}),
		),
		mediaUpload: optionalWire(
			strictStruct({
				assetId: optionalWire(WireUuid),
				contentType: optionalWire(
					enumWire(["image/jpeg", "image/png", "video/mp4"]),
				),
				fileName: optionalWire(maxWire(minWire(Schema.String, 1), 512)),
				fileSizeBytes: optionalWire(maxWire(PositiveInteger, 1073741824)),
				fileType: optionalWire(
					enumWire(["image/jpeg", "image/png", "video/mp4"]),
				),
				key: optionalWire(maxWire(minWire(Schema.String, 1), 2048)),
				parts: optionalWire(SourceAudioUploadCompleteSchema.fields.parts),
				uploadId: optionalWire(maxWire(minWire(Schema.String, 1), 2048)),
			}),
		),
		replacesDraft: optionalWire(
			strictStruct({
				campaignId: WireUuid,
				updatedAt: WireIsoDateTime(),
			}),
		).annotate({
			description:
				"Only for a confirmed replacement of an eligible open draft, using its freshly read ID and timestamp.",
		}),
		setupRequestId: optionalWire(WireUuidV4).annotate({
			description:
				"Reuse this UUID only for retries of the same setup. Use a new one for different content.",
		}),
		setupSave: optionalWire(
			strictStruct({
				appleMusicUrl: optionalWire(nullableWire(Schema.String)),
				playLinkId: minWire(Schema.String, 1),
				sourceSurface: defaultWire(Schema.Literal("mcp"), "mcp"),
			}),
		),
		url: optionalWire(maxWire(Schema.String, 8192)),
		...partialWire(CreativeSelectionSchema).fields,
		...partialWire(SourceAudioUploadCompleteSchema).fields,
	}),
	(input) => !input.catalog || input.action === "read",
	{
		message: "Request a social catalog only with action=read.",
		path: ["catalog"],
	},
);

/** @public Published by the standalone SDK. */
export const GeneratedCreativeSchema = strictStruct({
	clipDurationSeconds: Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
	clipStartSeconds: Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
	errorMessage: nullableWire(maxWire(Schema.String, 2000)),
	id: WireUuid,
	progressPercent: nullableWire(maxWire(minWire(Schema.Finite, 0), 100)),
	status: enumWire(["COMPLETED", "FAILED", "PENDING", "PROCESSING"]),
	templateVariant: maxWire(Schema.String, 100),
	thumbnailUrl: maxWire(Schema.String, 8192),
	videoUrl: maxWire(Schema.String, 8192),
});

const CountrySchema = strictStruct({
	code: lengthWire(Schema.String, 2),
	name: minWire(Schema.String, 1),
});

/** @public Published by the standalone SDK. */
export const LocationOutputSchema = strictStruct({
	activeStep: enumWire(["location", "adCopy"]),
	availableCountries: optionalWire(mutableArray(CountrySchema)),
	campaignId: WireUuid,
	completedSteps: optionalWire(
		Schema.mutable(
			Schema.Tuple([
				Schema.Literal("content"),
				Schema.Literal("creative"),
				Schema.Literal("location"),
			]),
		),
	),
	location: strictStruct({
		countries: mutableArray(CountrySchema),
		mode: enumWire(["WORLDWIDE", "INCLUDE"]),
	}),
	recommendedCountries: optionalWire(mutableArray(CountrySchema)),
	updatedAt: WireIsoDateTime(),
});

/** @public Published by the standalone SDK. */
export const MediaUploadResultSchema = Schema.Union([
	strictStruct({
		expiresAt: WireIsoDateTime(),
		key: Schema.String,
		partSizeBytes: PositiveInteger,
		presignedPartUrls: mutableArray(WireUrl),
		uploadId: Schema.String,
	}),
	strictStruct({
		completed: Schema.Boolean,
		uploadedParts: mutableArray(
			strictStruct({
				etag: Schema.String,
				partNumber: PositiveInteger,
				sizeBytes: NonNegativeInteger,
			}),
		),
	}),
	strictStruct({
		etag: Schema.String,
		key: Schema.String,
		mediaAssetId: WireUuid,
		moderationStatus: Schema.String,
	}),
	strictStruct({ ok: Schema.Literal(true) }),
]);

/** @public Shared with the standalone SDK projection. */
export const SmartCampaignCreativeOutputSchema = strictStruct({
	budgetDraft: optionalWire(recordWire(Schema.String, Schema.Unknown)),
	campaignId: WireUuid,
	catalog: optionalWire(
		strictStruct({
			items: maxWire(
				mutableArray(
					strictStruct({
						createdAt: Schema.String,
						eligibleForPromotion: nullableWire(Schema.Boolean),
						id: Schema.String,
						mediaType: Schema.String,
						text: maxWire(Schema.String, 2000),
					}),
				),
				25,
			),
			nextCursor: nullableWire(Schema.String),
			source: enumWire(["facebook", "instagram"]),
		}),
	),
	draftState: optionalWire(enumWire(["available", "missing"])),
	generation: nullableWire(
		strictStruct({
			items: maxWire(mutableArray(GeneratedCreativeSchema), 100),
			jobId: WireUuid,
			phase: enumWire([
				"ANALYZING_AUDIO",
				"CHECKING_RENDERER",
				"FAILED",
				"FINALIZING",
				"PREPARING_TEMPLATES",
				"RENDERING",
			]),
		}),
	),
	generationJobId: optionalWire(WireUuid),
	locationDraft: optionalWire(LocationOutputSchema),
	mediaUpload: optionalWire(MediaUploadResultSchema),
	selectedCreativeIds: maxWire(mutableArray(WireUuid), 100),
	selectedSocialPosts: optionalWire(mutableArray(Schema.String)),
	setupDraft: optionalWire(recordWire(Schema.String, Schema.Unknown)),
	source: optionalWire(nullableWire(enumWire(["generate", "posts", "upload"]))),
	sourceAudio: optionalWire(
		strictStruct({
			fileName: nullableWire(Schema.String),
			fileSizeBytes: nullableWire(Schema.Finite),
			hookSeconds: mutableArray(Schema.Finite),
			isUploaded: Schema.Boolean,
			trackDurationSeconds: nullableWire(Schema.Finite),
		}),
	),
	updatedAt: nullableWire(WireIsoDateTime()),
	upload: optionalWire(
		strictStruct({
			campaignId: WireUuid,
			expiresAt: WireIsoDateTime(),
			partSizeBytes: Schema.Finite,
			presignedPartUrls: mutableArray(Schema.String),
			uploadId: Schema.String,
			uploadSessionId: WireUuid,
		}),
	),
	uploadedAssets: optionalWire(
		mutableArray(
			extendWire(UploadedSelectionSchema, {
				uploadStatus: enumWire(["success", "error"]),
			}),
		),
	),
	uploadStatus: optionalWire(
		strictStruct({
			campaignId: WireUuid,
			uploadedParts: mutableArray(
				strictStruct({
					etag: minWire(Schema.String, 1),
					partNumber: PositiveInteger,
					sizeBytes: NonNegativeInteger,
				}),
			),
		}),
	),
});

export const SMART_CAMPAIGN_CREATIVE_TOOL_DEFINITION = {
	description: `Inspect or prepare a Smart Campaign draft. Read the draft first when resuming. Confirm the exact edits, uploads or renders before acting. A draft never launches ads. Choose a Spotify release or playlist. Use save_setup with setupSave={playLinkId} and a stable UUID-v4 setupRequestId per setup flow; reuse it on retries, and start a new flow for different content. It returns setupDraft. Resume an open draft. Only after the user explicitly confirms replacing it, include top-level replacesDraft={campaignId,updatedAt} from a fresh read. A draft with a song attached cannot be replaced. Use read_budget for budgetDraft and save_budget with budgetSave={campaignId, expectedUpdatedAt, budgetAmountCents, budgetAmountMinor?, currency?, budgetType:DAILY|TOTAL, endDate:YYYY-MM-DD|null}. Amounts are exact minor units in the artist currency; use the budget policy from read_budget. Setup and budget saves only edit drafts and never launch or charge. Use read_location to read native draft targeting and save_location with locationSave={campaignId, expectedUpdatedAt, targeting:{mode:WORLDWIDE}|{mode:INCLUDE,countryCodes:[US]}} to save it. Read locationDraft first for the current revision; both location actions return locationDraft. Read generation progress, generated creatives and current selection with action=read. To discover owned social posts, explicitly add catalog={source:facebook|instagram,limit:1..25,after?:nextCursor}. Only requested catalog reads fetch connected-account posts; use catalog.items[].id directly in selectedSocialPosts. Pass nextCursor as after for another page. Catalog reads never alter selections, token state, or campaigns; provider failure is an error, and selection revalidates ownership. Use start_generation, retry_generation or clear_generation with campaignId and expectedUpdatedAt from read. Generation runs asynchronously; poll with read. Use source_audio_upload_status or abort_source_audio_upload with campaignId, expectedUpdatedAt, uploadId and uploadSessionId to inspect uploaded parts or abort the direct upload. Agents never approve or submit. Use action=select with campaignId and expectedUpdatedAt from read. Combine selectedCreativeIds (generated videos), selectedSocialPosts (owned META:post IDs) and uploadedAssets=[{mediaAssetId}] from dynamoi_list_media_assets. Each supplied list replaces that group. Omitted groups stay selected. To remove a group, use replaceAllSources=true and send every item to keep across all groups. Omit empty lists. Keep at least one item. source=generate|posts|upload only chooses the tab to show. Read the saved selection back. Uploaded metadata is resolved by the server; only owned, moderation-approved uploads can be selected. Selection never attests artist approval and never submits the campaign. Upload private JPEG/PNG/MP4 campaign media (1 GiB maximum) with start_media_upload, campaignId, expectedUpdatedAt and mediaUpload={assetId:UUID,fileName,fileSizeBytes,contentType}. Retain the returned key/uploadId and PUT each presigned part URL. Complete with complete_media_upload, a freshly inspected expectedUpdatedAt, and mediaUpload={assetId,fileName,fileSizeBytes,fileType,key,uploadId,parts:[{partNumber,etag}]}. Use media_upload_status or abort_media_upload with campaignId and mediaUpload={key,uploadId}; both remain usable after draft edits. A completed status means retry completion, not re-upload. Completion returns only a moderation receipt; poll dynamoi_list_media_assets and select only after APPROVED. Uploads do not edit the draft selection. Attach source MP3 audio to a draft with start_source_audio_upload, PUT each returned presigned part URL, then complete_source_audio_upload with the returned uploadId/uploadSessionId and part ETags. Both actions require campaignId, expectedUpdatedAt, fileSizeBytes, trackDurationSeconds and 0–2 hookSeconds. Read sourceAudio to confirm. Use import_source_audio with a public Dropbox share url, campaignId, expectedUpdatedAt, trackDurationSeconds and 0–2 hookSeconds (${MAX_SOURCE_AUDIO_MIB} MiB maximum). Google Drive is unsupported because it requires a Google API key. On timeout or an ambiguous result, re-read sourceAudio before retrying.`,
	destructiveHint: true,
	profiles: { directory: "advertised", full: "advertised" },
	name: "dynamoi_manage_smart_campaign_creative",
	openWorldHint: true,
	readOnlyHint: false,
	schema: SmartCampaignCreativeInputSchema,
	title: "Inspect or edit a Smart Campaign draft",
} as const;
