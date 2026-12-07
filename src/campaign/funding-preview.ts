import * as Schema from "effect/Schema";
import {
	enumWire,
	maxWire,
	minWire,
	nullableWire,
	WireIsoDateTime,
} from "../wire-schema.js";
import {
	WireCatalogCurrencySchema,
	CurrencyExponentSchema,
	MinorAmountSchema,
} from "./list.js";

export const CampaignFundingPreviewWireSchema = Schema.Struct({
	asOf: WireIsoDateTime(),
	availableBalanceMinor: nullableWire(MinorAmountSchema),
	consentCopy: Schema.String,
	consentCopyHash: Schema.String,
	consentVersion: Schema.String,
	currency: WireCatalogCurrencySchema,
	currencyExponent: CurrencyExponentSchema,
	firstWindowCardMinor: nullableWire(MinorAmountSchema),
	firstWindowCardUpperBoundMinor: MinorAmountSchema,
	firstWindowCreditCoverageMinor: nullableWire(MinorAmountSchema),
	firstWindowMinor: MinorAmountSchema,
	fullFlightCardMinor: nullableWire(MinorAmountSchema),
	fullFlightCardUpperBoundMinor: nullableWire(MinorAmountSchema),
	fullFlightCreditCoverageMinor: nullableWire(MinorAmountSchema),
	fullFlightMinor: nullableWire(MinorAmountSchema),
	fundingDays: Schema.Int.check(Schema.isGreaterThan(0)),
	initialWindowCount: maxWire(minWire(Schema.Int, 1), 2),
	nextExpiryAt: nullableWire(WireIsoDateTime()),
	status: enumWire(["known", "unavailable"]),
	windows: Schema.mutable(
		Schema.Array(
			Schema.Struct({
				budgetMinor: MinorAmountSchema,
				endsAt: WireIsoDateTime(),
				startsAt: WireIsoDateTime(),
			}),
		),
	),
});
