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
	strictWire,
	trimWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import { CAMPAIGN_LIMITS } from "../campaign-limits.js";

const CAMPAIGN_CREATIVE_SELECTION_LIMIT =
	CAMPAIGN_LIMITS.CAMPAIGN_CREATIVE_SELECTION_LIMIT;

const MAX_SOURCE_AUDIO_BYTES = CAMPAIGN_LIMITS.MAX_SOURCE_AUDIO_BYTES;

const MAX_SOURCE_AUDIO_MIB = CAMPAIGN_LIMITS.MAX_SOURCE_AUDIO_MIB;

export const UploadedSelectionSchema = strictWire(
	Schema.Struct({
		fileName: defaultWire(Schema.String, ""),
		fileSize: defaultWire(
			Schema.Finite.check(Schema.isInt()).check(
				Schema.isGreaterThanOrEqualTo(0),
			),
			0,
		),
		fileType: defaultWire(Schema.String, ""),
		id: defaultWire(Schema.String, ""),
		mediaAssetId: WireUuid,
	}),
);

export const CreativeSelectionSchema = strictWire(
	Schema.Struct({
		campaignId: WireUuid,
		expectedUpdatedAt: WireIsoDateTime(),
		selectedCreativeIds: optionalWire(
			maxWire(
				minWire(Schema.mutable(Schema.Array(WireUuid)), 1),
				CAMPAIGN_CREATIVE_SELECTION_LIMIT,
			),
		),
		selectedSocialPosts: optionalWire(
			maxWire(
				Schema.mutable(Schema.Array(maxWire(minWire(Schema.String, 1), 200))),
				CAMPAIGN_CREATIVE_SELECTION_LIMIT,
			),
		),
		source: optionalWire(enumWire(["generate", "posts", "upload"])),
		uploadedAssets: optionalWire(
			maxWire(
				Schema.mutable(Schema.Array(UploadedSelectionSchema)),
				CAMPAIGN_CREATIVE_SELECTION_LIMIT,
			),
		),
	}),
);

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

export const SourceAudioUploadSchema = strictWire(
	Schema.Struct({
		campaignId: WireUuid,
		expectedUpdatedAt: WireIsoDateTime(),
		fileSizeBytes: maxWire(
			Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThan(0)),
			MAX_SOURCE_AUDIO_BYTES,
		),
		hookSeconds: maxWire(
			Schema.mutable(
				Schema.Array(
					Schema.Finite.check(Schema.isInt()).check(
						Schema.isGreaterThanOrEqualTo(0),
					),
				),
			),
			2,
		),
		trackDurationSeconds: Schema.Finite.check(Schema.isGreaterThan(0)),
	}),
);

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
				Schema.mutable(
					Schema.Array(
						strictWire(
							Schema.Struct({
								etag: maxWire(minWire(Schema.String, 1), 200),
								partNumber: maxWire(
									minWire(Schema.Finite.check(Schema.isInt()), 1),
									10000,
								),
							}),
						),
					),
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
	strictWire(
		Schema.Struct({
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
			]),
			artistId: WireUuid,
			budgetSave: optionalWire(
				extendWire(CreativeGenerationSchema, {
					budgetAmountCents: Schema.Finite.check(Schema.isInt()).check(
						Schema.isGreaterThan(0),
					),
					budgetAmountMinor: optionalWire(
						Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThan(0)),
					),
					budgetType: enumWire(["DAILY", "TOTAL"]),
					currency: optionalWire(lengthWire(Schema.String, 3)),
					endDate: nullableWire(WireIsoDate),
				}),
			),
			catalog: optionalWire(
				strictWire(
					Schema.Struct({
						after: optionalWire(maxWire(minWire(Schema.String, 1), 2048)),
						limit: defaultWire(
							maxWire(minWire(Schema.Finite.check(Schema.isInt()), 1), 25),
							10,
						),
						source: enumWire(["facebook", "instagram"]),
					}),
				),
			),
			locationSave: optionalWire(
				extendWire(CreativeGenerationSchema, {
					targeting: Schema.Union([
						strictWire(Schema.Struct({ mode: Schema.Literal("WORLDWIDE") })),
						strictWire(
							Schema.Struct({
								countryCodes: maxWire(
									minWire(
										Schema.mutable(
											Schema.Array(lengthWire(trimWire(Schema.String), 2)),
										),
										1,
									),
									250,
								),
								mode: Schema.Literal("INCLUDE"),
							}),
						),
					]),
				}),
			),
			mediaUpload: optionalWire(
				strictWire(
					Schema.Struct({
						assetId: optionalWire(WireUuid),
						contentType: optionalWire(
							enumWire(["image/jpeg", "image/png", "video/mp4"]),
						),
						fileName: optionalWire(maxWire(minWire(Schema.String, 1), 512)),
						fileSizeBytes: optionalWire(
							maxWire(
								Schema.Finite.check(Schema.isInt()).check(
									Schema.isGreaterThan(0),
								),
								1073741824,
							),
						),
						fileType: optionalWire(
							enumWire(["image/jpeg", "image/png", "video/mp4"]),
						),
						key: optionalWire(maxWire(minWire(Schema.String, 1), 2048)),
						parts: optionalWire(SourceAudioUploadCompleteSchema.fields.parts),
						uploadId: optionalWire(maxWire(minWire(Schema.String, 1), 2048)),
					}),
				),
			),
			setupRequestId: optionalWire(WireUuidV4),
			setupSave: optionalWire(
				strictWire(
					Schema.Struct({
						appleMusicUrl: optionalWire(nullableWire(Schema.String)),
						playLinkId: minWire(Schema.String, 1),
						sourceSurface: defaultWire(Schema.Literal("mcp"), "mcp"),
					}),
				),
			),
			url: optionalWire(maxWire(Schema.String, 8192)),
			...partialWire(CreativeSelectionSchema).fields,
			...partialWire(SourceAudioUploadCompleteSchema).fields,
		}),
	),
	(input) => !input.catalog || input.action === "read",
	{
		message: "Request a social catalog only with action=read.",
		path: ["catalog"],
	},
);

export const GeneratedCreativeSchema = strictWire(
	Schema.Struct({
		clipDurationSeconds: Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
		clipStartSeconds: Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
		errorMessage: nullableWire(maxWire(Schema.String, 2000)),
		id: WireUuid,
		progressPercent: nullableWire(maxWire(minWire(Schema.Finite, 0), 100)),
		status: enumWire(["COMPLETED", "FAILED", "PENDING", "PROCESSING"]),
		templateVariant: maxWire(Schema.String, 100),
		thumbnailUrl: maxWire(Schema.String, 8192),
		videoUrl: maxWire(Schema.String, 8192),
	}),
);

const CountrySchema = strictWire(
	Schema.Struct({
		code: lengthWire(Schema.String, 2),
		name: minWire(Schema.String, 1),
	}),
);

export const LocationOutputSchema = strictWire(
	Schema.Struct({
		activeStep: enumWire(["location", "adCopy"]),
		availableCountries: optionalWire(
			Schema.mutable(Schema.Array(CountrySchema)),
		),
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
		location: strictWire(
			Schema.Struct({
				countries: Schema.mutable(Schema.Array(CountrySchema)),
				mode: enumWire(["WORLDWIDE", "INCLUDE"]),
			}),
		),
		recommendedCountries: optionalWire(
			Schema.mutable(Schema.Array(CountrySchema)),
		),
		updatedAt: WireIsoDateTime(),
	}),
);

export const MediaUploadResultSchema = Schema.Union([
	strictWire(
		Schema.Struct({
			expiresAt: WireIsoDateTime(),
			key: Schema.String,
			partSizeBytes: Schema.Finite.check(Schema.isInt()).check(
				Schema.isGreaterThan(0),
			),
			presignedPartUrls: Schema.mutable(Schema.Array(WireUrl)),
			uploadId: Schema.String,
		}),
	),
	strictWire(
		Schema.Struct({
			completed: Schema.Boolean,
			uploadedParts: Schema.mutable(
				Schema.Array(
					strictWire(
						Schema.Struct({
							etag: Schema.String,
							partNumber: Schema.Finite.check(Schema.isInt()).check(
								Schema.isGreaterThan(0),
							),
							sizeBytes: Schema.Finite.check(Schema.isInt()).check(
								Schema.isGreaterThanOrEqualTo(0),
							),
						}),
					),
				),
			),
		}),
	),
	strictWire(
		Schema.Struct({
			etag: Schema.String,
			key: Schema.String,
			mediaAssetId: WireUuid,
			moderationStatus: Schema.String,
		}),
	),
	strictWire(Schema.Struct({ ok: Schema.Literal(true) })),
]);

export const SmartCampaignCreativeOutputSchema = strictWire(
	Schema.Struct({
		budgetDraft: optionalWire(recordWire(Schema.String, Schema.Unknown)),
		campaignId: WireUuid,
		catalog: optionalWire(
			strictWire(
				Schema.Struct({
					items: maxWire(
						Schema.mutable(
							Schema.Array(
								strictWire(
									Schema.Struct({
										createdAt: Schema.String,
										eligibleForPromotion: nullableWire(Schema.Boolean),
										id: Schema.String,
										mediaType: Schema.String,
										text: maxWire(Schema.String, 2000),
									}),
								),
							),
						),
						25,
					),
					nextCursor: nullableWire(Schema.String),
					source: enumWire(["facebook", "instagram"]),
				}),
			),
		),
		draftState: optionalWire(enumWire(["available", "missing"])),
		generation: nullableWire(
			strictWire(
				Schema.Struct({
					items: maxWire(
						Schema.mutable(Schema.Array(GeneratedCreativeSchema)),
						100,
					),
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
		),
		generationJobId: optionalWire(WireUuid),
		locationDraft: optionalWire(LocationOutputSchema),
		mediaUpload: optionalWire(MediaUploadResultSchema),
		selectedCreativeIds: maxWire(Schema.mutable(Schema.Array(WireUuid)), 100),
		selectedSocialPosts: optionalWire(
			Schema.mutable(Schema.Array(Schema.String)),
		),
		setupDraft: optionalWire(recordWire(Schema.String, Schema.Unknown)),
		source: optionalWire(
			nullableWire(enumWire(["generate", "posts", "upload"])),
		),
		sourceAudio: optionalWire(
			strictWire(
				Schema.Struct({
					fileName: nullableWire(Schema.String),
					fileSizeBytes: nullableWire(Schema.Finite),
					hookSeconds: Schema.mutable(Schema.Array(Schema.Finite)),
					isUploaded: Schema.Boolean,
					trackDurationSeconds: nullableWire(Schema.Finite),
				}),
			),
		),
		updatedAt: nullableWire(WireIsoDateTime()),
		upload: optionalWire(
			strictWire(
				Schema.Struct({
					campaignId: WireUuid,
					expiresAt: WireIsoDateTime(),
					partSizeBytes: Schema.Finite,
					presignedPartUrls: Schema.mutable(Schema.Array(Schema.String)),
					uploadId: Schema.String,
					uploadSessionId: WireUuid,
				}),
			),
		),
		uploadedAssets: optionalWire(
			Schema.mutable(
				Schema.Array(
					extendWire(UploadedSelectionSchema, {
						uploadStatus: enumWire(["success", "error"]),
					}),
				),
			),
		),
		uploadStatus: optionalWire(
			strictWire(
				Schema.Struct({
					campaignId: WireUuid,
					uploadedParts: Schema.mutable(
						Schema.Array(
							strictWire(
								Schema.Struct({
									etag: minWire(Schema.String, 1),
									partNumber: Schema.Finite.check(Schema.isInt()).check(
										Schema.isGreaterThan(0),
									),
									sizeBytes: Schema.Finite.check(Schema.isInt()).check(
										Schema.isGreaterThanOrEqualTo(0),
									),
								}),
							),
						),
					),
				}),
			),
		),
	}),
);

export const SMART_CAMPAIGN_CREATIVE_TOOL_DEFINITION = {
	description: `Use save_setup with setupSave={playLinkId, appleMusicUrl?} and a stable UUID-v4 setupRequestId per setup flow; reuse it on retries, and start a new flow for different content. It returns setupDraft. Use read_budget for budgetDraft and save_budget with budgetSave={campaignId, expectedUpdatedAt, budgetAmountCents, budgetAmountMinor?, currency?, budgetType:DAILY|TOTAL, endDate:YYYY-MM-DD|null}. Amounts are exact minor units in the artist currency; use the budget policy from read_budget. Setup and budget saves only edit drafts and never launch or charge. Use read_location to read native draft targeting and save_location with locationSave={campaignId, expectedUpdatedAt, targeting:{mode:WORLDWIDE}|{mode:INCLUDE,countryCodes:[US]}} to save it. Read locationDraft first for the current revision; both location actions return locationDraft. Read generation progress, generated creatives and current selection with action=read. To discover owned social posts, explicitly add catalog={source:facebook|instagram,limit:1..25,after?:nextCursor}. Only requested catalog reads fetch connected-account posts; use catalog.items[].id directly in selectedSocialPosts. Pass nextCursor as after for another page. Catalog reads never alter selections, token state, or campaigns; provider failure is an error, and selection revalidates ownership. Use start_generation, retry_generation or clear_generation with campaignId and expectedUpdatedAt from read. Generation runs asynchronously; poll with read. Use source_audio_upload_status or abort_source_audio_upload with campaignId, expectedUpdatedAt, uploadId and uploadSessionId to inspect uploaded parts or abort the direct upload. Agents never approve or submit. Use action=select with campaignId and expectedUpdatedAt from read, source=generate|posts|upload, and selectedCreativeIds, selectedSocialPosts (owned META:post IDs), or uploadedAssets=[{mediaAssetId}] from dynamoi_list_media_assets. Omit selectedCreativeIds for social or uploaded media. Uploaded metadata is resolved by the server; only owned, moderation-approved uploads can be selected. Selection never attests artist approval and never submits the campaign. Upload private JPEG/PNG/MP4 campaign media (1 GiB maximum) with start_media_upload, campaignId, expectedUpdatedAt and mediaUpload={assetId:UUID,fileName,fileSizeBytes,contentType}. Retain the returned key/uploadId and PUT each presigned part URL. Complete with complete_media_upload, a freshly inspected expectedUpdatedAt, and mediaUpload={assetId,fileName,fileSizeBytes,fileType,key,uploadId,parts:[{partNumber,etag}]}. Use media_upload_status or abort_media_upload with campaignId and mediaUpload={key,uploadId}; both remain usable after draft edits. A completed status means retry completion, not re-upload. Completion returns only a moderation receipt; poll dynamoi_list_media_assets and select only after APPROVED. Uploads do not edit the draft selection. Attach source MP3 audio to a draft with start_source_audio_upload, PUT each returned presigned part URL, then complete_source_audio_upload with the returned uploadId/uploadSessionId and part ETags. Both actions require campaignId, expectedUpdatedAt, fileSizeBytes, trackDurationSeconds and 0–2 hookSeconds. Read sourceAudio to confirm. Use import_source_audio with a public Dropbox share url, campaignId, expectedUpdatedAt, trackDurationSeconds and 0–2 hookSeconds (${MAX_SOURCE_AUDIO_MIB} MiB maximum). Google Drive is unsupported because it requires a Google API key. On timeout or an ambiguous result, re-read sourceAudio before retrying.`,
	destructiveHint: true,
	profiles: { directory: "advertised", full: "advertised" },
	name: "dynamoi_manage_smart_campaign_creative",
	openWorldHint: true,
	readOnlyHint: false,
	schema: SmartCampaignCreativeInputSchema,
	title: "Manage Smart Campaign Draft Creative",
} as const;
