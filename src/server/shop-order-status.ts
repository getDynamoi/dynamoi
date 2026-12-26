import { createOutputEnvelopeSchema } from "./output-schemas.js";
import {
	SHOP_PAUSE_CONTRACT,
	SHOP_RESUME_CONTRACT,
	SHOP_RESTART_CONTRACT,
} from "../shop/shop-order-status.js";
export const DynamoiShopPauseInputSchema =
	SHOP_PAUSE_CONTRACT.mcp.definition.schema;
export const DynamoiShopResumeInputSchema =
	SHOP_RESUME_CONTRACT.mcp.definition.schema;
/** @public Shared with the standalone SDK projection. */
export const DynamoiShopRestartInputSchema =
	SHOP_RESTART_CONTRACT.mcp.definition.schema;
export const SHOP_STATUS_TOOL_DEFINITIONS = [
	{
		...SHOP_PAUSE_CONTRACT.mcp.definition,
		outputSchema: createOutputEnvelopeSchema(
			SHOP_PAUSE_CONTRACT.mobile.responseSchema,
		),
	},
	{
		...SHOP_RESUME_CONTRACT.mcp.definition,
		outputSchema: createOutputEnvelopeSchema(
			SHOP_RESUME_CONTRACT.mobile.responseSchema,
		),
	},
	{
		...SHOP_RESTART_CONTRACT.mcp.definition,
		outputSchema: createOutputEnvelopeSchema(
			SHOP_RESTART_CONTRACT.mobile.responseSchema,
		),
	},
] as const;
