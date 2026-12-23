// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import {
	enumWire,
	WireUuid,
	optionalWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import { DateRangeSchema } from "../insights/smart-link-analytics.js";

export const CampaignAnalyticsInputSchema = strictStruct({
	campaignId: formatWire(Schema.String, WireUuid),
	dateRange: optionalWire(DateRangeSchema),
	format: optionalWire(enumWire(["json", "summary"])),
	granularity: optionalWire(enumWire(["TOTAL", "DAILY"])),
});
