import {
	nullableWire,
	enumWire,
	WireIsoDateTime,
	WireUuid,
	defaultWire,
	extendWire,
	maxWire,
	minWire,
	optionalWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const MobileSmartCampaignUuidSchema = WireUuid;

export const MobileSmartCampaignRevisionSchema = WireIsoDateTime();

const MobileSmartCampaignCreativeItemSchema = Schema.Struct({
	clipDurationSeconds: Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
	clipStartSeconds: Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
	errorMessage: nullableWire(Schema.String),
	id: MobileSmartCampaignUuidSchema,
	progressPercent: nullableWire(maxWire(minWire(Schema.Finite, 0), 100)),
	status: enumWire(["PENDING", "PROCESSING", "COMPLETED", "FAILED"]),
	templateVariant: minWire(Schema.String, 1),
	thumbnailUrl: Schema.String.check(
		Schema.isPattern(/^(?:https:\/\/|\/)/u, {
			toJsonSchema: () => ({ pattern: /^(?:https:\/\/|\/)/u.source }),
		}),
	),
	videoUrl: Schema.String.check(
		Schema.isPattern(/^(?:https:\/\/|\/)/u, {
			toJsonSchema: () => ({ pattern: /^(?:https:\/\/|\/)/u.source }),
		}),
	),
});

export const MobileSmartCampaignUploadedAssetSchema = Schema.Struct({
	errorMessage: optionalWire(nullableWire(Schema.String)),
	fileName: minWire(Schema.String, 1),
	fileSize: Schema.Finite.check(Schema.isInt()).check(
		Schema.isGreaterThanOrEqualTo(0),
	),
	fileType: minWire(Schema.String, 1),
	id: minWire(Schema.String, 1),
	mediaAssetId: optionalWire(nullableWire(Schema.String)),
	progress: optionalWire(maxWire(minWire(Schema.Finite, 0), 100)),
	source: optionalWire(enumWire(["UPLOAD", "EXISTING"])),
	storageKey: optionalWire(nullableWire(Schema.String)),
	storageProvider: optionalWire(enumWire(["R2", "CLOUDFLARE", "S3", "GCS"])),
	tempUrl: optionalWire(nullableWire(Schema.String)),
	thumbnailUrl: optionalWire(nullableWire(Schema.String)),
	uploadStatus: optionalWire(
		enumWire(["pending", "uploading", "success", "error"]),
	),
});

export const UploadedAssetResponseSchema = extendWire(
	MobileSmartCampaignUploadedAssetSchema,
	{
		moderationReasonCode: optionalWire(Schema.String),
		moderationStatus: optionalWire(nullableWire(Schema.String)),
	},
);

export const MobileSmartCampaignCreativeResponseSchema = Schema.Struct({
	activeStep: Schema.Literal("creative"),
	campaignId: MobileSmartCampaignUuidSchema,
	creative: Schema.Struct({
		completed: Schema.Boolean,
		generation: nullableWire(
			Schema.Struct({
				completedCount: Schema.Finite.check(Schema.isInt()).check(
					Schema.isGreaterThanOrEqualTo(0),
				),
				failedCount: Schema.Finite.check(Schema.isInt()).check(
					Schema.isGreaterThanOrEqualTo(0),
				),
				inProgressCount: Schema.Finite.check(Schema.isInt()).check(
					Schema.isGreaterThanOrEqualTo(0),
				),
				items: Schema.mutable(
					Schema.Array(MobileSmartCampaignCreativeItemSchema),
				),
				jobErrorMessage: nullableWire(Schema.String),
				jobId: MobileSmartCampaignUuidSchema,
				phase: enumWire([
					"CHECKING_RENDERER",
					"ANALYZING_AUDIO",
					"PREPARING_TEMPLATES",
					"RENDERING",
					"FINALIZING",
					"FAILED",
				]),
				totalCount: Schema.Finite.check(Schema.isInt()).check(
					Schema.isGreaterThanOrEqualTo(0),
				),
			}),
		),
		selectedCreativeIds: Schema.mutable(
			Schema.Array(MobileSmartCampaignUuidSchema),
		),
		selectedSocialPosts: defaultWire(
			Schema.mutable(Schema.Array(Schema.String)),
			[],
		),
		source: nullableWire(enumWire(["generate", "posts", "upload"])),
		sourceAudio: Schema.Struct({
			fileName: nullableWire(Schema.String),
			fileSizeBytes: nullableWire(
				Schema.Finite.check(Schema.isInt()).check(
					Schema.isGreaterThanOrEqualTo(0),
				),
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
			isUploaded: Schema.Boolean,
			trackDurationSeconds: nullableWire(
				Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
			),
		}),
		uploadedAssets: defaultWire(
			Schema.mutable(Schema.Array(UploadedAssetResponseSchema)),
			[],
		),
	}),
	updatedAt: nullableWire(MobileSmartCampaignRevisionSchema),
});
