// @generated from shared public contracts. Do not edit.
import * as Schema from "effect/Schema";
import {
	enumWire,
	maxWire,
	minWire,
	nullableWire,
	optionalWire,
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

/** Optional on the wire so saved requests can replay. A new card draw requires both. */
export const launchFundingReviewFields = {
	reviewedCardMinor: optionalWire(
		MinorAmountSchema.annotate({
			description:
				"Card amount shown at launch, in minor units. Use the known funding preview's fullFlightCardMinor for TOTAL or firstWindowCardMinor for DAILY. Refresh unavailable prices before launch.",
		}),
	),
	reviewedCurrency: optionalWire(
		WireCatalogCurrencySchema.annotate({
			description:
				"Currency from the same funding preview as reviewedCardMinor.",
		}),
	),
};
