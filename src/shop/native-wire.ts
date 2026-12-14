import {
	nullableWire,
	enumWire,
	WireUuid,
	extendWire,
	maxWire,
	minWire,
	optionalWire,
	strictWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import { SHOP_MAX_TARGET_COUNTRY_CODES } from "../shop-limits.js";
import {
	ShopCountryCodesSchema,
	ShopCurrencySchema,
	ShopCustomDurationDaysSchema,
	ShopPositiveIntSchema,
} from "./shop-agent-wire.js";

const ShopLocaleSchema = maxWire(minWire(Schema.String, 2), 35);

export const ShopNativePromotionSchema = strictWire(
	Schema.Struct({
		locale: ShopLocaleSchema,
		contentLocale: optionalWire(ShopLocaleSchema),
		publicLocale: optionalWire(ShopLocaleSchema),
		slug: maxWire(minWire(Schema.String, 1), 160),
		tier: maxWire(minWire(Schema.String, 1), 32),
		youtubeUrl: optionalWire(nullableWire(maxWire(Schema.String, 500))),
		countryMode: optionalWire(enumWire(["GLOBAL", "INCLUDE"])),
		countryCodes: optionalWire(
			maxWire(ShopCountryCodesSchema, SHOP_MAX_TARGET_COUNTRY_CODES),
		),
		customTargetViews: optionalWire(ShopPositiveIntSchema),
		campaignDurationDays: optionalWire(ShopCustomDurationDaysSchema),
	}),
);

export const ShopNativeCheckoutRequestSchema = extendWire(
	ShopNativePromotionSchema,
	{
		requestId: WireUuid,
		expectedTotal: strictWire(
			Schema.Struct({
				amountCents: ShopPositiveIntSchema,
				currency: ShopCurrencySchema,
			}),
		),
	},
);
