import {
	enumWire,
	WireUuid,
	optionalWire,
	strictWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import { DateRangeSchema } from "../insights/smart-link-analytics.js";

export const CampaignAnalyticsInputSchema = strictWire(
	Schema.Struct({
		campaignId: formatWire(Schema.String, WireUuid),
		dateRange: optionalWire(DateRangeSchema),
		format: optionalWire(enumWire(["json", "summary"])),
		granularity: optionalWire(enumWire(["TOTAL", "DAILY"])),
	}),
);
