// @generated from shared public contracts. Do not edit.
import { flow } from "effect/Function";
import * as Schema from "effect/Schema";
import { strictWire } from "./wire-schema.js";

export const strictStruct = flow(Schema.Struct, strictWire);
export const mutableArray = flow(Schema.Array, Schema.mutable);
