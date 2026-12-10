import { maxWire, trimWire } from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const SmartLinkSearchQuerySchema = maxWire(trimWire(Schema.String), 120);
