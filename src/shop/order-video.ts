// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import { addWireIssue } from "../shared-schemas.js";
import {
	enumWire,
	nullableWire,
	WireUuid,
	defaultWire,
	extendWire,
	maxWire,
	minWire,
	optionalWire,
	partialWire,
	superRefineWire,
	trimWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

/** @public Published by the standalone SDK. */
export const ShopAttachVideoRequestSchema = strictStruct({
	shopOrderId: maxWire(minWire(trimWire(Schema.String), 1), 255),
	youtubeUrl: maxWire(minWire(trimWire(Schema.String), 1), 500),
	clientRequestId: WireUuid,
	phase: defaultWire(enumWire(["preview", "confirm"]), "preview"),
	expectedOrderState: optionalWire(Schema.String),
});

/** @public Published by the standalone SDK. */
export const ShopReplaceVideoRequestSchema = extendWire(
	ShopAttachVideoRequestSchema,
	{
		campaignId: maxWire(minWire(trimWire(Schema.String), 1), 255),
	},
);

/** @public Published npm API of `@dynamoi/mcp/shop/order-video`; external consumers may import it. */
export const ShopVideoDestinationSchema = strictStruct({
	artistId: Schema.String,
	artistSlug: Schema.String,
	organizationSlug: Schema.String,
});

/** @public Published by the standalone SDK. */
export const ShopVideoResponseSchema = superRefineWire(
	strictStruct({
		phase: enumWire(["preview", "confirmed"]),
		outcome: optionalWire(
			enumWire(["attached", "queued", "duplicate", "launch_failed"]),
		),
		message: optionalWire(Schema.String),
		destination: optionalWire(nullableWire(ShopVideoDestinationSchema)),
		proposed: optionalWire(
			extendWire(partialWire(ShopAttachVideoRequestSchema), {
				campaignId: optionalWire(Schema.String),
			}),
		),
		expected: optionalWire(strictStruct({ expectedOrderState: Schema.String })),
	}),
	(value, ctx) => {
		if (
			value.phase === "preview"
				? !(value.proposed && value.expected)
				: !value.outcome
		)
			addWireIssue(ctx, "Incomplete Shop video result.");
	},
);

function videoContract<
	const Name extends string,
	const Title extends string,
	const Description extends string,
	S,
>(name: Name, title: Title, description: Description, schema: S) {
	return {
		mcp: {
			definition: {
				name,
				title,
				description,
				schema,
				profiles: { directory: "excluded", full: "advertised" },
				readOnlyHint: false,
				destructiveHint: true,
				openWorldHint: true,
				idempotentHint: true,
			},
			scopes: ["dynamoi:read", "dynamoi:campaign.write", "dynamoi:mcp.full"],
			directoryReason:
				"Full-only explicit reviewed Shop order video command; directory unchanged.",
		},
		mobile: { responseSchema: ShopVideoResponseSchema },
	} as const;
}

/** @public Shared with the standalone SDK projection. */
export const SHOP_ATTACH_VIDEO_CONTRACT = videoContract(
	"dynamoi_attach_shop_order_video",
	"Attach Shop Order Video",
	"Attach the first video to an authorized paid order; existing channel ownership and order-to-artist move rules apply. Requires editor access and full profile. Preview, review with the user, then confirm using the same clientRequestId and expectedOrderState. Reuse the original ID to reconcile an uncertain result. Does not charge or refund.",
	extendWire(ShopAttachVideoRequestSchema, {
		artistId: maxWire(minWire(Schema.String, 1), 255),
	}),
);
/** @public Shared with the standalone SDK projection. */
export const SHOP_REPLACE_VIDEO_CONTRACT = videoContract(
	"dynamoi_replace_shop_promotion_video",
	"Replace Shop Promotion Video",
	"Replace a rejected video only when the existing policy replacement offer is active; preserves the original paid budget and targeting. Requires editor access and full profile. Preview, review with the user, then confirm using the same clientRequestId and expectedOrderState. Reuse the original ID to reconcile an uncertain result. Does not charge or refund.",
	extendWire(ShopReplaceVideoRequestSchema, {
		artistId: maxWire(minWire(Schema.String, 1), 255),
	}),
);
