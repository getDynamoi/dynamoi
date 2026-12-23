// @generated from shared public contracts. Do not edit.
import { strictStruct, mutableArray } from "../wire-collections.js";
import { NonNegativeInteger } from "../integer-wire.js";
import {
	nullableWire,
	WireIsoDateTime,
	defaultWire,
	extendWire,
	maxWire,
	minWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

/** @public Published npm API of `@dynamoi/mcp/shop/purchase-history`; external consumers may import it. */
export const ShopHistoryCursorSchema = strictStruct({
	createdAtISO: WireIsoDateTime(),
	orderId: maxWire(minWire(Schema.String, 1), 255),
});

/** @public Published by the standalone SDK. */
export const ShopHistoryRequestSchema = strictStruct({
	locale: maxWire(minWire(Schema.String, 2), 30),
	selectedOrderId: defaultWire(nullableWire(maxWire(Schema.String, 255)), null),
	before: defaultWire(nullableWire(ShopHistoryCursorSchema), null),
});

/** @public Published npm API of `@dynamoi/mcp/shop/purchase-history`; external consumers may import it. */
export const ShopPurchaseRowSchema = strictStruct({
	id: Schema.String,
	orderReferenceLabel: Schema.String,
	campaignId: nullableWire(Schema.String),
	dateISO: Schema.String,
	dateLabel: Schema.String,
	endDateISO: nullableWire(Schema.String),
	endDateLabel: Schema.String,
	videoTitle: Schema.String,
	thumbnailUrl: nullableWire(Schema.String),
	packageTierLabel: Schema.String,
	amountCents: NonNegativeInteger,
	amountLabel: Schema.String,
	statusLabel: Schema.String,
	statusTone: Schema.String,
	isSelected: Schema.Boolean,
});

/** @public Published by the standalone SDK. */
export const ShopHistoryResponseSchema = strictStruct({
	nextCursor: nullableWire(ShopHistoryCursorSchema),
	rows: maxWire(mutableArray(ShopPurchaseRowSchema), 10),
});

export const SHOP_HISTORY_CONTRACT = {
	mcp: {
		definition: {
			name: "dynamoi_get_shop_purchase_history",
			title: "Read Shop Purchase History",
			description:
				"Read the authorized artist's buyer-safe purchase history, 10 orders per page. Pass nextCursor as before for continuation. Uses the same localized dates, client price labels and order/remedy display states as the web. Informational read only; no refunds, provider IDs or fulfillment changes.",
			schema: extendWire(ShopHistoryRequestSchema, {
				artistId: maxWire(minWire(Schema.String, 1), 255),
			}),
			profiles: { directory: "excluded", full: "advertised" },
			readOnlyHint: true,
			destructiveHint: false,
			openWorldHint: false,
		},
		scopes: ["dynamoi:read", "dynamoi:mcp.full"],
		directoryReason:
			"Full-only claimed purchase history; directory profile unchanged.",
	},
	mobile: { responseSchema: ShopHistoryResponseSchema },
} as const;
