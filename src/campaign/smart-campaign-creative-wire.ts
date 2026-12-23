// @generated from shared public contracts. Do not edit.
import { mutableArray } from "../wire-collections.js";
import { NonNegativeInteger } from "../integer-wire.js";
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

/** @public Published by the standalone SDK. */
export const MobileSmartCampaignUuidSchema = WireUuid;

/** @public Published by the standalone SDK. */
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

/** @public Published by the standalone SDK. */
export const MobileSmartCampaignUploadedAssetSchema = Schema.Struct({
	errorMessage: optionalWire(nullableWire(Schema.String)),
	fileName: minWire(Schema.String, 1),
	fileSize: NonNegativeInteger,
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

/** @public Published by the standalone SDK. */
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
				completedCount: NonNegativeInteger,
				failedCount: NonNegativeInteger,
				inProgressCount: NonNegativeInteger,
				items: mutableArray(MobileSmartCampaignCreativeItemSchema),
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
				totalCount: NonNegativeInteger,
			}),
		),
		selectedCreativeIds: mutableArray(MobileSmartCampaignUuidSchema),
		selectedSocialPosts: defaultWire(mutableArray(Schema.String), []),
		source: nullableWire(enumWire(["generate", "posts", "upload"])),
		sourceAudio: Schema.Struct({
			fileName: nullableWire(Schema.String),
			fileSizeBytes: nullableWire(NonNegativeInteger),
			hookSeconds: maxWire(mutableArray(NonNegativeInteger), 2),
			isUploaded: Schema.Boolean,
			trackDurationSeconds: nullableWire(
				Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
			),
		}),
		uploadedAssets: defaultWire(mutableArray(UploadedAssetResponseSchema), []),
	}),
	updatedAt: nullableWire(MobileSmartCampaignRevisionSchema),
});
