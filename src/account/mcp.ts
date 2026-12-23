// @generated from shared public contracts. Do not edit.
import { strictStruct, mutableArray } from "../wire-collections.js";
import {
	WireEmptyObject,
	enumWire,
	WireUuid,
	defaultWire,
	maxWire,
	minWire,
	optionalWire,
	passthroughWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const ToolFormatSchema = enumWire(["json", "summary"]);
/** @public Shared with the standalone SDK projection. */
export const DescriptiveEntitySchema = passthroughWire(
	Schema.Struct({
		id: optionalWire(Schema.String),
		name: optionalWire(Schema.String),
		publicUrl: optionalWire(Schema.String),
		summary: optionalWire(Schema.String),
	}),
);
export const DynamoiListArtistsInputSchema = strictStruct({
	artistId: optionalWire(formatWire(Schema.String, WireUuid)),
	query: optionalWire(maxWire(minWire(trimWire(Schema.String), 2), 80)),
	cursor: optionalWire(Schema.String),
	format: optionalWire(ToolFormatSchema),
	limit: optionalWire(
		maxWire(minWire(Schema.Finite.check(Schema.isInt()), 1), 50),
	),
});
const DynamoiGetCurrentUserIntentSchema = enumWire([
	"account_overview",
	"artist_access_check",
	"organization_access_check",
	"platform_connection_check",
]);
export const DynamoiGetCurrentUserInputSchema = strictStruct({
	format: optionalWire(ToolFormatSchema),
	intent: defaultWire(DynamoiGetCurrentUserIntentSchema, "account_overview"),
});
export const DynamoiAccountOverviewDescriptiveDataSchema = passthroughWire(
	Schema.Struct({
		artistCount: optionalWire(Schema.Finite),
		artists: optionalWire(
			Schema.Struct({
				count: Schema.Finite,
				summaries: mutableArray(DescriptiveEntitySchema),
			}),
		),
		organizationCount: optionalWire(Schema.Finite),
		recommendedNextActions: optionalWire(mutableArray(Schema.String)),
		state: optionalWire(passthroughWire(WireEmptyObject)),
		summary: optionalWire(Schema.String),
		user: optionalWire(Schema.Struct({ name: optionalWire(Schema.String) })),
	}),
);
export const DynamoiArtistListDescriptiveDataSchema = passthroughWire(
	Schema.Struct({
		artists: optionalWire(mutableArray(DescriptiveEntitySchema)),
		nextCursor: optionalWire(Schema.String),
		summary: optionalWire(Schema.String),
		totalCount: optionalWire(Schema.Finite),
	}),
);
