// @generated from shared public contracts. Do not edit.
import * as Schema from "effect/Schema";

// Keep the signed and fractional constraints identical across native payloads.
const Integer = Schema.Finite.check(Schema.isInt());
export const NonNegativeInteger = Integer.check(
	Schema.isGreaterThanOrEqualTo(0),
);
export const PositiveInteger = Integer.check(Schema.isGreaterThan(0));
