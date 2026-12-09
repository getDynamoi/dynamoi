// Generated from packages/application-api-contract/src/public-wire/smart-link/intake-native.ts. Do not edit.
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

export const BulkSmartLinkRequestSchema = strictWire(
	Schema.Struct({
		artistId: optionalWire(formatWire(Schema.String, WireUuid)),
		clientRequestId: optionalWire(formatWire(Schema.String, WireUuid)),
		spotifyArtistUrl: maxWire(minWire(trimWire(Schema.String), 1), 500),
		...CatalogPlanFields,
	}),
);

export const BulkSmartLinkTargetSchema = strictWire(
	Schema.Struct({
		existing: Schema.Boolean,
		releaseName: Schema.String,
		spotifyUrl: WireUrl,
		artworkUrl: optionalWire(nullableWire(WireUrl)),
	}),
);

export const BulkSmartLinkItemSchema = strictWire(
	Schema.Struct({
		message: nullableWire(Schema.String),
		playLinkId: nullableWire(Schema.String),
		publicUrl: nullableWire(WireUrl),
		spotifyUrl: WireUrl,
		status: enumWire(["created", "existing", "failed"]),
		artworkUrl: optionalWire(nullableWire(WireUrl)),
	}),
);

export const BulkSmartLinkWorkspaceSchema = Schema.Union(
	[
		strictWire(
			Schema.Struct({
				kind: Schema.Literal("existing"),
				organizationId: Schema.String,
				organizationName: Schema.String,
			}),
		),
		strictWire(Schema.Struct({ kind: Schema.Literal("new") })),
	],
	{ mode: "oneOf" },
).annotate({ "x-dynamoi-oneOf": true });

export const BulkSmartLinkReceiptSchema = Schema.Struct({
	artistId: nullableWire(Schema.String),
	clientRequestId: nullableWire(Schema.String),
	inputKind: enumWire(["spotify_url", "connected_artist"]),
	limit: Schema.Finite.check(Schema.isInt()),
	offset: Schema.Finite.check(Schema.isInt()),
	spotifyArtistId: Schema.String,
	spotifyArtistUrl: nullableWire(Schema.String),
});

export const BulkSmartLinkResponseSchema = strictWire(
	Schema.Struct({
		receipt: optionalWire(BulkSmartLinkReceiptSchema),
		settlement: optionalWire(Schema.Literal("expired_before_execution")),
		workspace: optionalWire(BulkSmartLinkWorkspaceSchema),
		artistId: nullableWire(Schema.String),
		count: maxWire(minWire(Schema.Finite.check(Schema.isInt()), 0), 25),
		existingCount: maxWire(minWire(Schema.Finite.check(Schema.isInt()), 0), 25),
		expiresAt: WireIsoDateTime(),
		items: maxWire(Schema.mutable(Schema.Array(BulkSmartLinkItemSchema)), 25),
		message: Schema.String,
		newCount: maxWire(minWire(Schema.Finite.check(Schema.isInt()), 0), 25),
		nextOffset: nullableWire(
			Schema.Finite.check(Schema.isInt()).check(
				Schema.isGreaterThanOrEqualTo(0),
			),
		),
		previewId: formatWire(Schema.String, WireUuid),
		spotifyArtistUrl: WireUrl,
		status: enumWire(["preview", "completed", "in_progress", "failed"]),
		targets: maxWire(
			Schema.mutable(Schema.Array(BulkSmartLinkTargetSchema)),
			25,
		),
	}),
);

export const BulkSmartLinkMcpResponseSchema = strictWire(
	extendWire(BulkSmartLinkResponseSchema, {
		items: maxWire(
			Schema.mutable(
				Schema.Array(omitWire(BulkSmartLinkItemSchema, { artworkUrl: true })),
			),
			25,
		),
		targets: maxWire(
			Schema.mutable(
				Schema.Array(omitWire(BulkSmartLinkTargetSchema, { artworkUrl: true })),
			),
			25,
		),
	}),
);

export type BulkSmartLinkMcpResponse =
	(typeof BulkSmartLinkMcpResponseSchema)["Type"];
