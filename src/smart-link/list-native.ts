// Generated from packages/application-api-contract/src/public-wire/smart-link/list-native.ts. Do not edit.
import { maxWire, trimWire } from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const SmartLinkSearchQuerySchema = maxWire(trimWire(Schema.String), 120);
