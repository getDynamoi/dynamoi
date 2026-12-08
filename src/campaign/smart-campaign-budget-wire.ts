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

export const MobileSmartCampaignBudgetTypeSchema = enumWire(["DAILY", "TOTAL"]);

export const MobileSmartCampaignBudgetDraftSchema: Schema.Struct<
	Record<string, Schema.Codec<unknown, unknown>>
> = Schema.Struct({
	budgetAmountCents: Schema.Int.check(Schema.isGreaterThan(0)),
	budgetAmountMinor: optionalWire(MobileMinorAmountSchema),
	budgetType: MobileSmartCampaignBudgetTypeSchema,
	currency: optionalWire(MobileCatalogCurrencySchema),
	currencyExponent: optionalWire(MobileCurrencyExponentSchema),
	endDate: nullableWire(WireIsoDate),
	endDateLabel: optionalWire(nullableWire(Schema.String)),
});

export const MobileSmartCampaignUuidSchema = WireUuid;

export const MobileSmartCampaignRevisionSchema = WireIsoDateTime();

export const MobileSmartCampaignBudgetResponseSchema: Schema.Struct<
	Record<string, Schema.Codec<unknown, unknown>>
> = Schema.Struct({
	activeStep: Schema.Literal("budget"),
	budget: nullableWire(MobileSmartCampaignBudgetDraftSchema),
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
