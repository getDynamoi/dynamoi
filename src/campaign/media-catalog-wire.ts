// @generated from shared public contracts. Do not edit.
import { NonNegativeInteger } from "../integer-wire.js";
import {
	enumWire,
	nullableWire,
	coercedWireNumber,
	defaultWire,
	maxWire,
	minWire,
	optionalWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const MobileMediaCatalogQuerySchema = Schema.Struct({
	after: optionalWire(maxWire(minWire(Schema.String, 1), 2048)),
	limit: defaultWire(
		maxWire(
			minWire(coercedWireNumber(Schema.Finite).check(Schema.isInt()), 1),
			25,
		),
		10,
	),
	source: enumWire(["facebook", "instagram", "uploads"]),
});

/** @public Published by the standalone SDK. */
export const MobileMediaCatalogItemSchema = Schema.Struct({
	createdAt: optionalWire(nullableWire(Schema.String)),
	eligibleForDraft: optionalWire(Schema.Boolean),
	eligibleForPromotion: nullableWire(Schema.Boolean),
	fileName: optionalWire(nullableWire(Schema.String)),
	fileSizeBytes: optionalWire(nullableWire(NonNegativeInteger)),
	id: Schema.String,
	mediaType: optionalWire(nullableWire(Schema.String)),
	moderationStatus: optionalWire(nullableWire(Schema.String)),
	text: Schema.String,
	thumbnailUrl: optionalWire(nullableWire(Schema.String)),
	url: optionalWire(nullableWire(Schema.String)),
});

export const MobileMediaCatalogResponseSchema = Schema.Struct({
	items: Schema.mutable(Schema.Array(MobileMediaCatalogItemSchema)),
	nextCursor: nullableWire(Schema.String),
	source: enumWire(["facebook", "instagram", "uploads"]),
	selectionRequired: optionalWire(Schema.Boolean),
});
