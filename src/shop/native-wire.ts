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

export const ShopNativePromotionSchema = strictWire(
	Schema.Struct({
		locale: maxWire(minWire(Schema.String, 2), 35),
		contentLocale: optionalWire(maxWire(minWire(Schema.String, 2), 35)),
		publicLocale: optionalWire(maxWire(minWire(Schema.String, 2), 35)),
		slug: maxWire(minWire(Schema.String, 1), 160),
		tier: maxWire(minWire(Schema.String, 1), 32),
		youtubeUrl: optionalWire(nullableWire(maxWire(Schema.String, 500))),
		countryMode: optionalWire(enumWire(["GLOBAL", "INCLUDE"])),
		countryCodes: optionalWire(
			maxWire(
				Schema.mutable(
					Schema.Array(
						Schema.String.check(
							Schema.isPattern(/^[A-Z]{2}$/, {
								toJsonSchema: () => ({ pattern: /^[A-Z]{2}$/.source }),
							}),
						),
					),
				),
				50,
			),
		),
		customTargetViews: optionalWire(
			Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThan(0)),
		),
		campaignDurationDays: optionalWire(
			maxWire(minWire(Schema.Finite.check(Schema.isInt()), 7), 30),
		),
	}),
);

export const ShopNativeCheckoutRequestSchema = extendWire(
	ShopNativePromotionSchema,
	{
		requestId: WireUuid,
		expectedTotal: strictWire(
			Schema.Struct({
				amountCents: Schema.Finite.check(Schema.isInt()).check(
					Schema.isGreaterThan(0),
				),
				currency: Schema.String.check(
					Schema.isPattern(/^[A-Z]{3}$/, {
						toJsonSchema: () => ({ pattern: /^[A-Z]{3}$/.source }),
					}),
				),
			}),
		),
	},
);
