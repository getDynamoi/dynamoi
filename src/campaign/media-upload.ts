import { PositiveInteger, NonNegativeInteger } from "../integer-wire.js";
import {
	WireIsoDateTime,
	WireUrl,
	WireUuid,
	extendWire,
	minWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const R2MultipartInitResponseSchema = Schema.Struct({
	expiresAt: WireIsoDateTime(),
	key: minWire(Schema.String, 1),
	partSizeBytes: PositiveInteger,
	presignedPartUrls: minWire(Schema.mutable(Schema.Array(WireUrl)), 1),
	uploadId: minWire(Schema.String, 1),
});

export const R2MultipartPartSchema = Schema.Struct({
	etag: minWire(Schema.String, 1),
	partNumber: PositiveInteger,
});

export const R2MultipartStatusPartSchema = extendWire(R2MultipartPartSchema, {
	sizeBytes: NonNegativeInteger,
});

export const R2MultipartUploadedCompleteResponseSchema = Schema.Struct({
	etag: minWire(Schema.String, 1),
	key: minWire(Schema.String, 1),
	mediaAssetId: WireUuid,
	moderationStatus: Schema.String,
});

export const MobileMediaUploadStatusResponseSchema = Schema.Struct({
	completed: Schema.Boolean,
	uploadedParts: Schema.mutable(Schema.Array(R2MultipartStatusPartSchema)),
});

export const MobileMediaUploadAbortResponseSchema = Schema.Struct({
	ok: Schema.Literal(true),
});
