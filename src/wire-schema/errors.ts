// @generated from shared public contracts. Do not edit.
import * as Schema from "effect/Schema";

export class WireSchemaError extends Schema.TaggedError<
	WireSchemaError,
	{ readonly brand: unique symbol }
>()("WireSchemaError", { message: Schema.String }) {}
