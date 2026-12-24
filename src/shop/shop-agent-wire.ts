// @generated from shared public contracts. Do not edit.
import { strictStruct, mutableArray } from "../wire-collections.js";
import {
	enumWire,
	nullableWire,
	WireIsoDateTime,
	WireUrl,
	WireUuid,
	defaultWire,
	maxWire,
	minWire,
	optionalWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import {
	SHOP_CUSTOM_MAX_DURATION_DAYS,
	SHOP_CUSTOM_MAX_TARGET_VIEWS,
	SHOP_CUSTOM_MIN_DURATION_DAYS,
	SHOP_CUSTOM_MIN_TARGET_VIEWS,
	SHOP_MAX_TARGET_COUNTRY_CODES,
} from "../shop-limits.js";

/** @public Published npm API of `@dynamoi/mcp/shop/shop-agent-wire`; external consumers may import it. */
export const DYNAMOI_SHOP_FULL_SCOPE = "dynamoi:mcp.full" as const;

const ShopIntSchema = Schema.Finite.check(Schema.isInt());

export const ShopPositiveIntSchema = ShopIntSchema.check(
	Schema.isGreaterThan(0),
);

export const ShopCurrencySchema = Schema.String.check(
	Schema.isPattern(/^[A-Z]{3}$/, {
		toJsonSchema: () => ({ pattern: /^[A-Z]{3}$/.source }),
	}),
);

export const ShopCountryCodesSchema = mutableArray(
	Schema.String.check(
		Schema.isPattern(/^[A-Z]{2}$/, {
			toJsonSchema: () => ({ pattern: /^[A-Z]{2}$/.source }),
		}),
	),
);

export const ShopCustomDurationDaysSchema = maxWire(
	minWire(ShopIntSchema, SHOP_CUSTOM_MIN_DURATION_DAYS),
	SHOP_CUSTOM_MAX_DURATION_DAYS,
);

const ShopPackageSelectionInputSchema = strictStruct({
	kind: Schema.Literal("package"),
	tier: enumWire(["starter", "standard", "premium"]),
});

const ShopCustomSelectionInputSchema = strictStruct({
	campaignDurationDays: ShopCustomDurationDaysSchema,
	kind: Schema.Literal("custom"),
	targetViews: maxWire(
		minWire(ShopIntSchema, SHOP_CUSTOM_MIN_TARGET_VIEWS),
		SHOP_CUSTOM_MAX_TARGET_VIEWS,
	),
});

/** @public Published npm API of `@dynamoi/mcp/shop/shop-agent-wire`; external consumers may import it. */
export const DynamoiShopSelectionInputSchema = Schema.Union(
	[ShopPackageSelectionInputSchema, ShopCustomSelectionInputSchema],
	{ mode: "oneOf" },
).annotate({ "x-dynamoi-oneOf": true });

const ShopGlobalTargetingInputSchema = strictStruct({
	mode: Schema.Literal("GLOBAL"),
});

const ShopIncludedTargetingInputSchema = strictStruct({
	countryCodes: maxWire(
		minWire(ShopCountryCodesSchema, 1),
		SHOP_MAX_TARGET_COUNTRY_CODES,
	),
	mode: Schema.Literal("INCLUDE"),
});

/** @public Published npm API of `@dynamoi/mcp/shop/shop-agent-wire`; external consumers may import it. */
export const DynamoiShopTargetingInputSchema = Schema.Union(
	[ShopGlobalTargetingInputSchema, ShopIncludedTargetingInputSchema],
	{ mode: "oneOf" },
).annotate({ "x-dynamoi-oneOf": true });

/** @public Shared with the standalone SDK projection. */
export const DynamoiShopGetQuoteInputSchema = strictStruct({
	marketLocale: maxWire(minWire(trimWire(Schema.String), 2), 35),
	selection: DynamoiShopSelectionInputSchema,
	storefrontSlug: maxWire(minWire(trimWire(Schema.String), 1), 160).check(
		Schema.isPattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
			toJsonSchema: () => ({ pattern: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.source }),
		}),
	),
	targeting: DynamoiShopTargetingInputSchema,
	// A pending video uses the first-party handoff after payment.
	youtubeUrl: optionalWire(
		Schema.Union([Schema.Literal(""), Schema.Literal("pending")]),
	),
});

/** @public Shared with the standalone SDK projection. */
export const DynamoiShopCreateCheckoutInputSchema = strictStruct({
	expectedTotal: strictStruct({
		amountMinor: ShopPositiveIntSchema,
		currency: ShopCurrencySchema,
	}),
	promotion: DynamoiShopGetQuoteInputSchema,
	requestId: formatWire(Schema.String, WireUuid),
});

const ShopSelectionOutputSchema = DynamoiShopSelectionInputSchema;

const ShopTargetingOutputSchema = Schema.Union(
	[
		ShopGlobalTargetingInputSchema,
		strictStruct({
			countryCodes: minWire(ShopCountryCodesSchema, 1),
			mode: Schema.Literal("INCLUDE"),
		}),
	],
	{ mode: "oneOf" },
).annotate({ "x-dynamoi-oneOf": true });

const ShopMoneyOutputSchema = strictStruct({
	amountMinor: ShopPositiveIntSchema,
	currency: ShopCurrencySchema,
	formatted: maxWire(minWire(Schema.String, 1), 80),
});

/** @public Shared with the standalone SDK projection. */
export const DynamoiShopQuoteDataSchema = strictStruct({
	campaignDurationDays: nullableWire(ShopPositiveIntSchema),
	estimatedViews: nullableWire(
		strictStruct({
			basis: Schema.Literal("rolling_30_day_cpv"),
			max: ShopIntSchema.check(Schema.isGreaterThanOrEqualTo(0)),
			min: ShopIntSchema.check(Schema.isGreaterThanOrEqualTo(0)),
			notGuaranteed: Schema.Literal(true),
		}),
	),
	kind: Schema.Literal("shop_quote"),
	reviewRequired: Schema.Boolean,
	selection: ShopSelectionOutputSchema,
	storefront: strictStruct({
		currency: ShopCurrencySchema,
		marketLocale: Schema.String,
		slug: Schema.String,
	}),
	targeting: ShopTargetingOutputSchema,
	total: ShopMoneyOutputSchema,
	/** Null while the video is pending; it is added after payment. */
	video: nullableWire(
		strictStruct({
			normalizedUrl: formatWire(Schema.String, WireUrl),
			videoId: Schema.String.check(
				Schema.isPattern(/^[A-Za-z0-9_-]{11}$/, {
					toJsonSchema: () => ({ pattern: /^[A-Za-z0-9_-]{11}$/.source }),
				}),
			),
		}),
	),
});

/** @public Shared with the standalone SDK projection. */
export const DynamoiShopCheckoutDataSchema = strictStruct({
	checkoutUrl: formatWire(Schema.String, WireUrl),
	expiresAt: formatWire(Schema.String, WireIsoDateTime({ offset: true })),
	kind: Schema.Literal("shop_checkout"),
	orderCreated: Schema.Literal(false),
	paymentCompleted: Schema.Literal(false),
	status: Schema.Literal("checkout_required"),
	total: ShopMoneyOutputSchema,
});

/** @public Shared with the standalone SDK projection. */
export type DynamoiShopGetQuoteInput =
	(typeof DynamoiShopGetQuoteInputSchema)["Type"];

/** @public Shared with the standalone SDK projection. */
export type DynamoiShopCreateCheckoutInput =
	(typeof DynamoiShopCreateCheckoutInputSchema)["Type"];

/** @public Shared with the standalone SDK projection. */
export type DynamoiShopQuoteData = (typeof DynamoiShopQuoteDataSchema)["Type"];

/** @public Shared with the standalone SDK projection. */
export type DynamoiShopCheckoutData =
	(typeof DynamoiShopCheckoutDataSchema)["Type"];

/** @public Shared with the standalone SDK projection. */
export const DynamoiShopListOrdersInputSchema = strictStruct({
	artistId: maxWire(minWire(trimWire(Schema.String), 1), 255),
	limit: defaultWire(maxWire(minWire(ShopIntSchema, 1), 20), 10),
	orderId: optionalWire(maxWire(minWire(trimWire(Schema.String), 1), 255)),
});

export const DynamoiShopOrdersDataSchema = strictStruct({
	orders: maxWire(
		mutableArray(
			strictStruct({
				campaignId: optionalWire(Schema.String),
				campaignStatus: nullableWire(Schema.String),
				completedAt: nullableWire(Schema.String),
				createdAt: Schema.String,
				deploymentCompletedAt: nullableWire(Schema.String),
				orderId: Schema.String,
				remedyOutcome: optionalWire(
					nullableWire(
						enumWire(["full_refund", "partial_refund", "no_refund"]),
					),
				),
				status: Schema.String,
			}),
		),
		20,
	),
});

/** @public Shared with the standalone SDK projection. */
export type DynamoiShopOrdersData =
	(typeof DynamoiShopOrdersDataSchema)["Type"];

export const SHOP_AGENT_TOOL_DEFINITIONS = [
	{
		description:
			"Read up to 20 newest Shop orders for an authorized artist, optionally filtered by order ID. Returns observed order status, independent remedy outcome, campaign status and fulfillment timestamps. No refunds or fulfillment changes.",
		destructiveHint: false,
		idempotentHint: true,
		name: "dynamoi_shop_list_orders",
		openWorldHint: false,
		profiles: { directory: "excluded", full: "advertised" },
		readOnlyHint: true,
		schema: DynamoiShopListOrdersInputSchema,
		title: "Check Shop order delivery",
	},
	{
		description:
			"Calculate a read-only Dynamoi Shop estimate for a one-off YouTube video promotion. The server derives storefront price, currency, targeting, and estimated views. Choose the video in Dynamoi after payment. This does not reserve a price, create checkout, collect payment, create an order, or launch a campaign.",
		destructiveHint: false,
		idempotentHint: true,
		name: "dynamoi_shop_get_quote",
		openWorldHint: false,
		profiles: { directory: "excluded", full: "advertised" },
		readOnlyHint: true,
		schema: DynamoiShopGetQuoteInputSchema,
		title: "Estimate a YouTube promotion",
	},
	{
		description:
			"After explicit user intent, revalidate and re-quote a one-off Dynamoi Shop YouTube promotion and create an unpaid Stripe Checkout Session. Add the video in Dynamoi after payment. The expected total is a compare-and-reject guard, never a price instruction. This does not charge the user, create an order, or launch a campaign; the user must open and complete Stripe Checkout.",
		destructiveHint: false,
		idempotentHint: true,
		name: "dynamoi_shop_create_checkout",
		openWorldHint: true,
		profiles: { directory: "excluded", full: "advertised" },
		readOnlyHint: false,
		schema: DynamoiShopCreateCheckoutInputSchema,
		title: "Create an unpaid Shop checkout",
	},
] as const;
