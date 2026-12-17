import { strictStruct } from "../wire-collections.js";
import * as Schema from "effect/Schema";
import { minWire, superRefineWire, enumWire } from "../wire-schema.js";
import {
	addRecoverySafetyIssues,
	ResultErrorRecoverySchema,
} from "./output-schemas.js";
import {
	DynamoiShopQuoteDataSchema,
	DynamoiShopCheckoutDataSchema,
	DynamoiShopOrdersDataSchema,
} from "../shop/shop-agent-wire.js";
import {
	SHOP_ORDERS_CONTRACT,
	SHOP_QUOTE_CONTRACT,
	SHOP_CHECKOUT_CONTRACT,
} from "../shop/commerce.js";
export {
	DynamoiShopSelectionInputSchema,
	DynamoiShopTargetingInputSchema,
	DynamoiShopGetQuoteInputSchema,
	DynamoiShopCreateCheckoutInputSchema,
	DynamoiShopQuoteDataSchema,
	DynamoiShopCheckoutDataSchema,
	DynamoiShopListOrdersInputSchema,
	DynamoiShopOrdersDataSchema,
	DYNAMOI_SHOP_FULL_SCOPE,
} from "../shop/shop-agent-wire.js";
export type {
	DynamoiShopGetQuoteInput,
	DynamoiShopCreateCheckoutInput,
	DynamoiShopQuoteData,
	DynamoiShopCheckoutData,
	DynamoiShopOrdersData,
} from "../shop/shop-agent-wire.js";
export { SHOP_MAX_TARGET_COUNTRY_CODES as DYNAMOI_SHOP_MAX_TARGET_COUNTRY_CODES } from "../shop-limits.js";
const ToolErrorEnvelopeSchema = superRefineWire(
	strictStruct({
		kind: enumWire(["validation", "business", "platform", "unknown"]),
		message: minWire(Schema.String, 1),
		...ResultErrorRecoverySchema.fields,
		status: Schema.Literal("error"),
	}),
	(value, context) => {
		addRecoverySafetyIssues(value, context);
	},
);
function shopOutput<S extends Schema.Top>(data: S) {
	return Schema.Union([
		strictStruct({ data, status: Schema.Literal("success") }),
		ToolErrorEnvelopeSchema,
	]);
}

export const SHOP_TOOL_DEFINITIONS = [
	{
		...SHOP_ORDERS_CONTRACT.mcp.definition,
		outputSchema: shopOutput(DynamoiShopOrdersDataSchema),
	},
	{
		...SHOP_QUOTE_CONTRACT.mcp.definition,
		outputSchema: shopOutput(DynamoiShopQuoteDataSchema),
	},
	{
		...SHOP_CHECKOUT_CONTRACT.mcp.definition,
		outputSchema: shopOutput(DynamoiShopCheckoutDataSchema),
	},
] as const;
