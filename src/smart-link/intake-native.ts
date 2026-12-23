// @generated from shared public contracts. Do not edit.
import { strictStruct, mutableArray } from "../wire-collections.js";
import { NonNegativeInteger } from "../integer-wire.js";
import {
	enumWire,
	nullableWire,
	WireIsoDateTime,
	WireUrl,
	WireUuid,
	defaultWire,
	extendWire,
	maxWire,
	minWire,
	optionalWire,
	omitWire,
	strictWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const CatalogPlanFields = {
	confirmedCount: optionalWire(
		maxWire(minWire(Schema.Finite.check(Schema.isInt()), 0), 25),
	),
	limit: defaultWire(
		maxWire(minWire(Schema.Finite.check(Schema.isInt()), 1), 25),
		25,
	),
	offset: defaultWire(
		maxWire(minWire(Schema.Finite.check(Schema.isInt()), 0), 10000),
		0,
	),
	phase: defaultWire(enumWire(["preview", "confirm"]), "preview"),
	previewId: optionalWire(formatWire(Schema.String, WireUuid)),
};

export const BulkSmartLinkRequestSchema = strictStruct({
	artistId: optionalWire(formatWire(Schema.String, WireUuid)),
	clientRequestId: optionalWire(formatWire(Schema.String, WireUuid)),
	spotifyArtistUrl: maxWire(minWire(trimWire(Schema.String), 1), 500),
	...CatalogPlanFields,
});

/** @public Published by the standalone SDK. */
export const BulkSmartLinkTargetSchema = strictStruct({
	existing: Schema.Boolean,
	releaseName: Schema.String,
	spotifyUrl: WireUrl,
	artworkUrl: optionalWire(nullableWire(WireUrl)),
});

/** @public Published by the standalone SDK. */
export const BulkSmartLinkItemSchema = strictStruct({
	message: nullableWire(Schema.String),
	playLinkId: nullableWire(Schema.String),
	publicUrl: nullableWire(WireUrl),
	spotifyUrl: WireUrl,
	status: enumWire(["created", "existing", "failed"]),
	artworkUrl: optionalWire(nullableWire(WireUrl)),
});

/** @public Published by the standalone SDK. */
export const BulkSmartLinkWorkspaceSchema = Schema.Union(
	[
		strictStruct({
			kind: Schema.Literal("existing"),
			organizationId: Schema.String,
			organizationName: Schema.String,
		}),
		strictStruct({ kind: Schema.Literal("new") }),
	],
	{ mode: "oneOf" },
).annotate({ "x-dynamoi-oneOf": true });

/** @public Published by the standalone SDK. */
export const BulkSmartLinkReceiptSchema = Schema.Struct({
	artistId: nullableWire(Schema.String),
	clientRequestId: nullableWire(Schema.String),
	inputKind: enumWire(["spotify_url", "connected_artist"]),
	limit: Schema.Finite.check(Schema.isInt()),
	offset: Schema.Finite.check(Schema.isInt()),
	spotifyArtistId: Schema.String,
	spotifyArtistUrl: nullableWire(Schema.String),
});

/** @public Published by the standalone SDK. */
export const BulkSmartLinkResponseSchema = strictStruct({
	receipt: optionalWire(BulkSmartLinkReceiptSchema),
	settlement: optionalWire(Schema.Literal("expired_before_execution")),
	workspace: optionalWire(BulkSmartLinkWorkspaceSchema),
	artistId: nullableWire(Schema.String),
	count: maxWire(minWire(Schema.Finite.check(Schema.isInt()), 0), 25),
	existingCount: maxWire(minWire(Schema.Finite.check(Schema.isInt()), 0), 25),
	expiresAt: WireIsoDateTime(),
	items: maxWire(mutableArray(BulkSmartLinkItemSchema), 25),
	message: Schema.String,
	newCount: maxWire(minWire(Schema.Finite.check(Schema.isInt()), 0), 25),
	nextOffset: nullableWire(NonNegativeInteger),
	previewId: formatWire(Schema.String, WireUuid),
	spotifyArtistUrl: WireUrl,
	status: enumWire(["preview", "completed", "in_progress", "failed"]),
	targets: maxWire(mutableArray(BulkSmartLinkTargetSchema), 25),
});

export const BulkSmartLinkMcpResponseSchema = strictWire(
	extendWire(BulkSmartLinkResponseSchema, {
		items: maxWire(
			mutableArray(omitWire(BulkSmartLinkItemSchema, { artworkUrl: true })),
			25,
		),
		targets: maxWire(
			mutableArray(omitWire(BulkSmartLinkTargetSchema, { artworkUrl: true })),
			25,
		),
	}),
);

export type BulkSmartLinkMcpResponse =
	(typeof BulkSmartLinkMcpResponseSchema)["Type"];
