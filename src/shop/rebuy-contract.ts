// @generated from shared public contracts. Do not edit.
import { strictStruct, mutableArray } from "../wire-collections.js";
import { addWireIssue } from "../shared-schemas.js";
import { NonNegativeInteger, PositiveInteger } from "../integer-wire.js";
import {
	enumWire,
	nullableWire,
	WireUrl,
	WireUuid,
	defaultWire,
	extendWire,
	maxWire,
	minWire,
	omitWire,
	optionalWire,
	superRefineWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import { SHOP_CUSTOM_PRICING_VERSION } from "./pricing-version.js";
import { ShopNativeCheckoutRequestSchema } from "./native-wire.js";

const range = strictStruct({
	min: NonNegativeInteger,
	max: NonNegativeInteger,
});

const base = strictStruct({
	countryCodes: defaultWire(
		maxWire(
			mutableArray(
				Schema.String.check(
					Schema.isPattern(/^[A-Z]{2}$/, {
						toJsonSchema: () => ({ pattern: /^[A-Z]{2}$/.source }),
					}),
				),
			),
			50,
		),
		[],
	),
	countryMode: defaultWire(enumWire(["GLOBAL", "INCLUDE"]), "GLOBAL"),
	currency: Schema.String.check(
		Schema.isPattern(/^[A-Z]{3}$/, {
			toJsonSchema: () => ({ pattern: /^[A-Z]{3}$/.source }),
		}),
	),
	marketLocale: maxWire(minWire(Schema.String, 2), 30),
});

/** @public Published by the standalone SDK. */
export const ShopRebuyCustomRequestSchema = extendWire(base, {
	budgetAmountMajor: optionalWire(
		nullableWire(maxWire(PositiveInteger, Number.MAX_SAFE_INTEGER)),
	),
	targetViews: maxWire(
		minWire(Schema.Finite.check(Schema.isInt()), 25000),
		1000000,
	),
});

/** @public Published by the standalone SDK. */
export const ShopRebuyPresetsRequestSchema = extendWire(base, {
	budgets: maxWire(
		minWire(
			mutableArray(
				strictStruct({
					key: maxWire(minWire(Schema.String, 1), 64),
					budgetCents: PositiveInteger,
				}),
			),
			1,
		),
		10,
	),
});

/** @public Published npm API of `@dynamoi/mcp/shop/rebuy-contract`; external consumers may import it. */
export const ShopRebuyQuoteSchema = strictStruct({
	amountCents: PositiveInteger,
	currency: Schema.String.check(
		Schema.isPattern(/^[A-Z]{3}$/, {
			toJsonSchema: () => ({ pattern: /^[A-Z]{3}$/.source }),
		}),
	),
	estimatedViews: range,
	pricingVersion: Schema.Literal(SHOP_CUSTOM_PRICING_VERSION),
	reviewRequired: Schema.Boolean,
	targetViews: PositiveInteger,
});

/** @public Published by the standalone SDK. */
export const ShopRebuyCustomResponseSchema = strictStruct({
	quote: ShopRebuyQuoteSchema,
});

/** @public Published npm API of `@dynamoi/mcp/shop/rebuy-contract`; external consumers may import it. */
export const ShopRebuyEstimateSchema = strictStruct({
	key: Schema.String,
	estimatedViews: range,
	checkoutAvailable: Schema.Boolean,
	targetingIssue: nullableWire(Schema.Literal("broaden_targeting_required")),
});

/** @public Published by the standalone SDK. */
export const ShopRebuyPresetsResponseSchema = strictStruct({
	estimates: maxWire(mutableArray(ShopRebuyEstimateSchema), 10),
});

/** @public Published by the standalone SDK. */
export const ShopRebuyCheckoutRequestSchema = extendWire(
	omitWire(ShopNativeCheckoutRequestSchema, {
		requestId: true,
		slug: true,
		publicLocale: true,
	}),
	{
		shopSlug: maxWire(minWire(Schema.String, 1), 160),
		youtubeUrl: maxWire(minWire(Schema.String, 1), 500),
		extensionSourceShopOrderId: optionalWire(
			nullableWire(maxWire(minWire(Schema.String, 1), 255)),
		),
		returnToBuyer: defaultWire(Schema.Boolean, true),
		clientRequestId: WireUuid,
		phase: defaultWire(enumWire(["preview", "confirm"]), "preview"),
	},
);

/** @public Published npm API of `@dynamoi/mcp/shop/rebuy-contract`; external consumers may import it. */
export const ShopRebuyProposalSchema = omitWire(
	ShopRebuyCheckoutRequestSchema,
	{
		phase: true,
	},
);

/** @public Published by the standalone SDK. */
export const ShopRebuyCheckoutResponseSchema = superRefineWire(
	strictStruct({
		phase: enumWire(["preview", "created"]),
		proposed: optionalWire(ShopRebuyProposalSchema),
		url: optionalWire(WireUrl),
	}),
	(value, ctx) => {
		if (value.phase === "preview" ? !value.proposed : !value.url)
			addWireIssue(ctx, "Incomplete unpaid checkout result.");
	},
);

export const SHOP_REBUY_CUSTOM_CONTRACT = {
	mcp: {
		definition: {
			name: "dynamoi_quote_shop_rebuy_custom",
			title: "Quote Returning Buyer Custom Promotion",
			description:
				"Read a custom promotion price and view estimate for an artist you can access, using the same returning-buyer offer and viewer-location rules as the website. Keep this market locale and currency when preparing checkout. Returned ranges already include any eligible offer; do not add a bonus again. No price is reserved.",
			schema: extendWire(ShopRebuyCustomRequestSchema, {
				artistId: maxWire(minWire(Schema.String, 1), 255),
			}),
			profiles: { directory: "excluded", full: "advertised" },
			readOnlyHint: true,
			destructiveHint: false,
			openWorldHint: false,
		},
		scopes: ["dynamoi:read", "dynamoi:mcp.full"],
		directoryReason:
			"Full-only claimed buyer flow; public and order-capability buying remain distinct.",
	},
	mobile: { responseSchema: ShopRebuyCustomResponseSchema },
} as const;

export const SHOP_REBUY_PRESETS_CONTRACT = {
	mcp: {
		definition: {
			name: "dynamoi_estimate_shop_rebuy_packages",
			title: "Estimate Returning Buyer Packages",
			description:
				"Read view estimates for up to ten package prices using the same returning-buyer offer and viewer-location rules as the website. Returned ranges already include any eligible offer; do not add a bonus again. No price is reserved.",
			schema: extendWire(ShopRebuyPresetsRequestSchema, {
				artistId: maxWire(minWire(Schema.String, 1), 255),
			}),
			profiles: { directory: "excluded", full: "advertised" },
			readOnlyHint: true,
			destructiveHint: false,
			openWorldHint: false,
		},
		scopes: ["dynamoi:read", "dynamoi:mcp.full"],
		directoryReason:
			"Full-only claimed buyer flow; public and order-capability buying remain distinct.",
	},
	mobile: { responseSchema: ShopRebuyPresetsResponseSchema },
} as const;

/** @public Shared with the standalone SDK projection. */
export const SHOP_REBUY_CHECKOUT_CONTRACT = {
	mcp: {
		definition: {
			name: "dynamoi_prepare_shop_rebuy_checkout",
			title: "Prepare Returning Buyer Checkout",
			description:
				"Preview the selected video, viewer locations and expected total. Use the quote market locale as locale. Confirm only after user approval, keeping the same clientRequestId and expectedTotal. Before opening unpaid Stripe Checkout, Dynamoi checks the current total and applies its existing buyer-offer and purchase-email rules. Creating checkout does not pay, create an order or launch a promotion. Reconcile uncertain outcomes with the original request ID and exact input.",
			schema: extendWire(ShopRebuyCheckoutRequestSchema, {
				artistId: maxWire(minWire(Schema.String, 1), 255),
			}),
			profiles: { directory: "excluded", full: "advertised" },
			readOnlyHint: false,
			destructiveHint: false,
			openWorldHint: true,
			idempotentHint: true,
		},
		scopes: ["dynamoi:read", "dynamoi:mcp.full"],
		directoryReason:
			"Full-only claimed buyer flow; public and order-capability buying remain distinct.",
	},
	mobile: { responseSchema: ShopRebuyCheckoutResponseSchema },
} as const;
