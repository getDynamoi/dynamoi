import { Schema } from "effect";
import { optionalWire, strictWire } from "../wire-schema.js";
import { createOutputEnvelopeSchema } from "./output-schemas.js";
import {
	SHOP_ATTACH_VIDEO_CONTRACT,
	SHOP_REPLACE_VIDEO_CONTRACT,
} from "../shop/order-video.js";
/** @public Shared with the standalone SDK projection. */
export const DynamoiShopAttachVideoInputSchema =
	SHOP_ATTACH_VIDEO_CONTRACT.mcp.definition.schema;
/** @public Shared with the standalone SDK projection. */
export const DynamoiShopReplaceVideoInputSchema =
	SHOP_REPLACE_VIDEO_CONTRACT.mcp.definition.schema;
function videoOutput(
	schema: typeof SHOP_ATTACH_VIDEO_CONTRACT.mobile.responseSchema,
) {
	return strictWire(
		createOutputEnvelopeSchema(schema).mapFields(
			(fields) => ({ ...fields, validationCode: optionalWire(Schema.String) }),
			{ unsafePreserveChecks: true },
		),
	);
}
export const SHOP_VIDEO_TOOL_DEFINITIONS = [
	{
		...SHOP_ATTACH_VIDEO_CONTRACT.mcp.definition,
		outputSchema: videoOutput(SHOP_ATTACH_VIDEO_CONTRACT.mobile.responseSchema),
	},
	{
		...SHOP_REPLACE_VIDEO_CONTRACT.mcp.definition,
		outputSchema: videoOutput(
			SHOP_REPLACE_VIDEO_CONTRACT.mobile.responseSchema,
		),
	},
] as const;
