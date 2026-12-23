// @generated from shared public contracts. Do not edit.
import {
	CampaignDailyMaximumStatusSchema,
	MobileCampaignBudgetPresentationSchema,
} from "./budget-presentation.js";
import {
	enumWire,
	nullableWire,
	WireIsoDate,
	WireIsoDateTime,
	WireUuid,
	optionalWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import {
	WireCatalogCurrencySchema as MobileCatalogCurrencySchema,
	CurrencyExponentSchema as MobileCurrencyExponentSchema,
	MinorAmountSchema as MobileMinorAmountSchema,
} from "./list.js";

/** @public Published by the standalone SDK. */
export const MobileSmartCampaignBudgetTypeSchema = enumWire(["DAILY", "TOTAL"]);

const budgetDraft = Schema.Struct({
	budgetAmountCents: Schema.Int.check(Schema.isGreaterThan(0)),
	budgetAmountMinor: optionalWire(MobileMinorAmountSchema),
	budgetType: MobileSmartCampaignBudgetTypeSchema,
	currency: optionalWire(MobileCatalogCurrencySchema),
	currencyExponent: optionalWire(MobileCurrencyExponentSchema),
	endDate: nullableWire(WireIsoDate),
	endDateLabel: optionalWire(nullableWire(Schema.String)),
});

/** @public Published by the standalone SDK. */
export const MobileSmartCampaignUuidSchema = WireUuid;

/** @public Published by the standalone SDK. */
export const MobileSmartCampaignRevisionSchema = WireIsoDateTime();

const budgetResponse = Schema.Struct({
	activeStep: Schema.Literal("budget"),
	budget: nullableWire(budgetDraft),
	budgetPresentation: optionalWire(MobileCampaignBudgetPresentationSchema),
	campaignId: MobileSmartCampaignUuidSchema,
	currency: optionalWire(MobileCatalogCurrencySchema),
	currencyExponent: optionalWire(MobileCurrencyExponentSchema),
	policy: Schema.Struct({
		maximumDailyBudgetCents: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
		maximumDailyBudgetMinor: optionalWire(MobileMinorAmountSchema),
		minimumCampaignDays: Schema.Int.check(Schema.isGreaterThan(0)),
		minimumDailyBudgetCents: Schema.Int.check(Schema.isGreaterThan(0)),
		minimumDailyBudgetMinor: optionalWire(MobileMinorAmountSchema),
		minimumEndDate: WireIsoDate,
		minimumTotalBudgetCents: Schema.Int.check(Schema.isGreaterThan(0)),
		minimumTotalBudgetMinor: optionalWire(MobileMinorAmountSchema),
		platform: Schema.Literal("META"),
		dailyMaximumStatus: optionalWire(CampaignDailyMaximumStatusSchema),
	}),
	updatedAt: MobileSmartCampaignRevisionSchema,
});

// Keep the public codecs' original declaration surface. Native projections derive from the concrete schema.
/** @public Published by the standalone SDK. */
export type SmartBudgetOutput = typeof budgetResponse.Type;
type PublishedBudgetSchema = Schema.Struct<
	Record<string, Schema.Codec<unknown, unknown>>
>;
/** @public Published by the standalone SDK. */
export const MobileSmartCampaignBudgetDraftSchema: PublishedBudgetSchema =
	budgetDraft;
export const MobileSmartCampaignBudgetResponseSchema: PublishedBudgetSchema =
	budgetResponse;
