import {
	nullableWire,
	WireIsoDate,
	optionalWire,
	enumWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import { MinorAmountSchema } from "./list.js";

export const CampaignDailyMaximumStatusSchema = enumWire([
	"available",
	"restricted",
	"unknown",
]);

export const MobileCampaignBudgetPresentationSchema = Schema.Struct({
	minimumBudgetMinor: optionalWire(nullableWire(MinorAmountSchema)),
	maximumBudgetMinor: optionalWire(nullableWire(MinorAmountSchema)),
	presetAmountsMinor: Schema.mutable(Schema.Array(MinorAmountSchema)),
	defaultEndDate: optionalWire(WireIsoDate),
	flightDays: nullableWire(
		Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThan(0)),
	),
	effectiveDailyBudgetMinor: nullableWire(MinorAmountSchema),
	dailyMaximumStatus: optionalWire(CampaignDailyMaximumStatusSchema),
});
