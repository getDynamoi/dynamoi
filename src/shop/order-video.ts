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
	strictWire,
	superRefineWire,
	trimWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const ShopAttachVideoRequestSchema = strictWire(
	Schema.Struct({
		shopOrderId: maxWire(minWire(trimWire(Schema.String), 1), 255),
		youtubeUrl: maxWire(minWire(trimWire(Schema.String), 1), 500),
		clientRequestId: WireUuid,
		phase: defaultWire(enumWire(["preview", "confirm"]), "preview"),
		expectedOrderState: optionalWire(Schema.String),
	}),
);

export const ShopReplaceVideoRequestSchema = extendWire(
	ShopAttachVideoRequestSchema,
	{
		campaignId: maxWire(minWire(trimWire(Schema.String), 1), 255),
	},
);

/** @public Published npm API of `@dynamoi/mcp/shop/order-video`; external consumers may import it. */
export const ShopVideoDestinationSchema = strictWire(
	Schema.Struct({
		artistId: Schema.String,
		artistSlug: Schema.String,
		organizationSlug: Schema.String,
	}),
);

export const ShopVideoResponseSchema = superRefineWire(
	strictWire(
		Schema.Struct({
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
			expected: optionalWire(
				strictWire(Schema.Struct({ expectedOrderState: Schema.String })),
			),
		}),
	),
	(value, ctx) => {
		if (
			value.phase === "preview"
				? !(value.proposed && value.expected)
				: !value.outcome
		)
			ctx.addIssue({
				code: "custom",
				message: "Incomplete Shop video result.",
			});
	},
);

export const SHOP_ATTACH_VIDEO_CONTRACT = {
	mcp: {
		definition: {
			name: "dynamoi_attach_shop_order_video",
			title: "Attach Shop Order Video",
			description:
				"Attach the first video to an authorized paid order; existing channel ownership and order-to-artist move rules apply. Requires editor access and full profile. Preview, review with the user, then confirm using the same clientRequestId and expectedOrderState. Reuse the original ID to reconcile an uncertain result. Does not charge or refund.",
			schema: extendWire(ShopAttachVideoRequestSchema, {
				artistId: maxWire(minWire(Schema.String, 1), 255),
			}),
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

export const SHOP_REPLACE_VIDEO_CONTRACT = {
	mcp: {
		definition: {
			name: "dynamoi_replace_shop_promotion_video",
			title: "Replace Shop Promotion Video",
			description:
				"Replace a rejected video only when the existing policy replacement offer is active; preserves the original paid budget and targeting. Requires editor access and full profile. Preview, review with the user, then confirm using the same clientRequestId and expectedOrderState. Reuse the original ID to reconcile an uncertain result. Does not charge or refund.",
			schema: extendWire(ShopReplaceVideoRequestSchema, {
				artistId: maxWire(minWire(Schema.String, 1), 255),
			}),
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
