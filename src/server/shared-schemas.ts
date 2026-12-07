import * as Schema from "effect/Schema";
import {
	WireUuid,
	formatWire,
	maxWire,
	optionalWire,
	trimWire,
} from "../wire-schema";
export { ToolFormatSchema } from "../account/mcp";
export const UserIntentSummarySchema = optionalWire(
	maxWire(trimWire(Schema.String), 500),
);
export const ClientRequestIdSchema = optionalWire(
	formatWire(Schema.String, WireUuid),
);
import { SMART_LINK_ANALYTICS_CONTRACT } from "../insights/smart-link-analytics.js";
export const IsoCalendarDateSchema =
	SMART_LINK_ANALYTICS_CONTRACT.isoCalendarDateSchema;
export const DateRangeSchema = SMART_LINK_ANALYTICS_CONTRACT.dateRangeSchema;
