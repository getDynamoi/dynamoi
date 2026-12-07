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
	strictWire,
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

export const DYNAMOI_SHOP_FULL_SCOPE = "dynamoi:mcp.full" as const;

const ShopPackageSelectionInputSchema = strictWire(
	Schema.Struct({
		kind: Schema.Literal("package"),
		tier: enumWire(["starter", "standard", "premium"]),
	}),
);

const ShopCustomSelectionInputSchema = strictWire(
	Schema.Struct({
		campaignDurationDays: maxWire(
			minWire(
				Schema.Finite.check(Schema.isInt()),
				SHOP_CUSTOM_MIN_DURATION_DAYS,
			),
			SHOP_CUSTOM_MAX_DURATION_DAYS,
		),
		kind: Schema.Literal("custom"),
		targetViews: maxWire(
			minWire(
				Schema.Finite.check(Schema.isInt()),
				SHOP_CUSTOM_MIN_TARGET_VIEWS,
			),
			SHOP_CUSTOM_MAX_TARGET_VIEWS,
		),
	}),
);

export const DynamoiShopSelectionInputSchema = Schema.Union(
	[ShopPackageSelectionInputSchema, ShopCustomSelectionInputSchema],
	{ mode: "oneOf" },
).annotate({ "x-dynamoi-oneOf": true });

const ShopGlobalTargetingInputSchema = strictWire(
	Schema.Struct({ mode: Schema.Literal("GLOBAL") }),
);

const ShopIncludedTargetingInputSchema = strictWire(
	Schema.Struct({
		countryCodes: maxWire(
			minWire(
				Schema.mutable(
					Schema.Array(
						Schema.String.check(
							Schema.isPattern(/^[A-Z]{2}$/, {
								toJsonSchema: () => ({ pattern: /^[A-Z]{2}$/.source }),
							}),
						),
					),
				),
				1,
			),
			SHOP_MAX_TARGET_COUNTRY_CODES,
		),
		mode: Schema.Literal("INCLUDE"),
	}),
);

export const DynamoiShopTargetingInputSchema = Schema.Union(
	[ShopGlobalTargetingInputSchema, ShopIncludedTargetingInputSchema],
	{ mode: "oneOf" },
).annotate({ "x-dynamoi-oneOf": true });

export const DynamoiShopGetQuoteInputSchema = strictWire(
	Schema.Struct({
		marketLocale: maxWire(minWire(trimWire(Schema.String), 2), 35),
		selection: DynamoiShopSelectionInputSchema,
		storefrontSlug: maxWire(minWire(trimWire(Schema.String), 1), 160).check(
			Schema.isPattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
				toJsonSchema: () => ({ pattern: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.source }),
			}),
		),
		targeting: DynamoiShopTargetingInputSchema,
		// Pay first, video later, as on every other purchase surface: omit the
		// URL or send "" or "pending" to add the video after payment.
		youtubeUrl: optionalWire(
			Schema.Union([
				Schema.Literal(""),
				Schema.Literal("pending"),
				maxWire(formatWire(trimWire(Schema.String), WireUrl), 500),
			]),
		),
	}),
);

export const DynamoiShopCreateCheckoutInputSchema = strictWire(
	Schema.Struct({
		expectedTotal: strictWire(
			Schema.Struct({
				amountMinor: Schema.Finite.check(Schema.isInt()).check(
					Schema.isGreaterThan(0),
				),
				currency: Schema.String.check(
					Schema.isPattern(/^[A-Z]{3}$/, {
						toJsonSchema: () => ({ pattern: /^[A-Z]{3}$/.source }),
					}),
				),
			}),
		),
		promotion: DynamoiShopGetQuoteInputSchema,
		requestId: formatWire(Schema.String, WireUuid),
	}),
);

const ShopSelectionOutputSchema = DynamoiShopSelectionInputSchema;

const ShopTargetingOutputSchema = Schema.Union(
	[
		ShopGlobalTargetingInputSchema,
		strictWire(
			Schema.Struct({
				countryCodes: minWire(
					Schema.mutable(
						Schema.Array(
							Schema.String.check(
								Schema.isPattern(/^[A-Z]{2}$/, {
									toJsonSchema: () => ({ pattern: /^[A-Z]{2}$/.source }),
								}),
							),
						),
					),
					1,
				),
				mode: Schema.Literal("INCLUDE"),
			}),
		),
	],
	{ mode: "oneOf" },
).annotate({ "x-dynamoi-oneOf": true });

const ShopMoneyOutputSchema = strictWire(
	Schema.Struct({
		amountMinor: Schema.Finite.check(Schema.isInt()).check(
			Schema.isGreaterThan(0),
		),
		currency: Schema.String.check(
			Schema.isPattern(/^[A-Z]{3}$/, {
				toJsonSchema: () => ({ pattern: /^[A-Z]{3}$/.source }),
			}),
		),
		formatted: maxWire(minWire(Schema.String, 1), 80),
	}),
);

export const DynamoiShopQuoteDataSchema = strictWire(
	Schema.Struct({
		campaignDurationDays: nullableWire(
			Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThan(0)),
		),
		estimatedViews: nullableWire(
			strictWire(
				Schema.Struct({
					basis: Schema.Literal("rolling_30_day_cpv"),
					max: Schema.Finite.check(Schema.isInt()).check(
						Schema.isGreaterThanOrEqualTo(0),
					),
					min: Schema.Finite.check(Schema.isInt()).check(
						Schema.isGreaterThanOrEqualTo(0),
					),
					notGuaranteed: Schema.Literal(true),
				}),
			),
		),
		kind: Schema.Literal("shop_quote"),
		reviewRequired: Schema.Boolean,
		selection: ShopSelectionOutputSchema,
		storefront: strictWire(
			Schema.Struct({
				currency: Schema.String.check(
					Schema.isPattern(/^[A-Z]{3}$/, {
						toJsonSchema: () => ({ pattern: /^[A-Z]{3}$/.source }),
					}),
				),
				marketLocale: Schema.String,
				slug: Schema.String,
			}),
		),
		targeting: ShopTargetingOutputSchema,
		total: ShopMoneyOutputSchema,
		/** Null while the video is pending; it is added after payment. */
		video: nullableWire(
			strictWire(
				Schema.Struct({
					normalizedUrl: formatWire(Schema.String, WireUrl),
					videoId: Schema.String.check(
						Schema.isPattern(/^[A-Za-z0-9_-]{11}$/, {
							toJsonSchema: () => ({ pattern: /^[A-Za-z0-9_-]{11}$/.source }),
						}),
					),
				}),
			),
		),
	}),
);

export const DynamoiShopCheckoutDataSchema = strictWire(
	Schema.Struct({
		checkoutUrl: formatWire(Schema.String, WireUrl),
		expiresAt: formatWire(Schema.String, WireIsoDateTime({ offset: true })),
		kind: Schema.Literal("shop_checkout"),
		orderCreated: Schema.Literal(false),
		paymentCompleted: Schema.Literal(false),
		status: Schema.Literal("checkout_required"),
		total: ShopMoneyOutputSchema,
	}),
);

export type DynamoiShopGetQuoteInput =
	(typeof DynamoiShopGetQuoteInputSchema)["Type"];

export type DynamoiShopCreateCheckoutInput =
	(typeof DynamoiShopCreateCheckoutInputSchema)["Type"];

export type DynamoiShopQuoteData = (typeof DynamoiShopQuoteDataSchema)["Type"];

export type DynamoiShopCheckoutData =
	(typeof DynamoiShopCheckoutDataSchema)["Type"];

export const DynamoiShopListOrdersInputSchema = strictWire(
	Schema.Struct({
		artistId: maxWire(minWire(trimWire(Schema.String), 1), 255),
		limit: defaultWire(
			maxWire(minWire(Schema.Finite.check(Schema.isInt()), 1), 20),
			10,
		),
		orderId: optionalWire(maxWire(minWire(trimWire(Schema.String), 1), 255)),
	}),
);

export const DynamoiShopOrdersDataSchema = strictWire(
	Schema.Struct({
		orders: maxWire(
			Schema.mutable(
				Schema.Array(
					strictWire(
						Schema.Struct({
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
				),
			),
			20,
		),
	}),
);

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
		title: "Read Shop Orders",
	},
	{
		description:
			"Calculate a read-only Dynamoi Shop estimate for a one-off YouTube video promotion. The server derives storefront price, currency, targeting, and estimated views. The YouTube video is optional: omit youtubeUrl to add it after payment. This does not reserve a price, create checkout, collect payment, create an order, or launch a campaign.",
		destructiveHint: false,
		idempotentHint: true,
		name: "dynamoi_shop_get_quote",
		openWorldHint: false,
		profiles: { directory: "excluded", full: "advertised" },
		readOnlyHint: true,
		schema: DynamoiShopGetQuoteInputSchema,
		title: "Get Shop Promotion Estimate",
	},
	{
		description:
			"After explicit user intent, revalidate and re-quote a one-off Dynamoi Shop YouTube promotion and create an unpaid Stripe Checkout Session. The expected total is a compare-and-reject guard, never a price instruction. This does not charge the user, create an order, or launch a campaign; the user must open and complete Stripe Checkout.",
		destructiveHint: false,
		idempotentHint: true,
		name: "dynamoi_shop_create_checkout",
		openWorldHint: true,
		profiles: { directory: "excluded", full: "advertised" },
		readOnlyHint: false,
		schema: DynamoiShopCreateCheckoutInputSchema,
		title: "Create Unpaid Shop Checkout",
	},
] as const;
