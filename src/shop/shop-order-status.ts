import {
	enumWire,
	nullableWire,
	WireUuid,
	defaultWire,
	extendWire,
	maxWire,
	minWire,
	optionalWire,
	strictWire,
	superRefineWire,
	trimWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

const ActionSchema = enumWire(["pause", "resume", "restart"]);

export const ShopStatusIntentSchema = superRefineWire(
	strictWire(
		Schema.Struct({
			campaignId: maxWire(minWire(trimWire(Schema.String), 1), 255),
			shopOrderId: maxWire(minWire(trimWire(Schema.String), 1), 255),
			action: ActionSchema,
			youtubeUrl: optionalWire(
				maxWire(minWire(trimWire(Schema.String), 1), 500),
			),
			targetingConfirmed: optionalWire(Schema.Boolean),
		}),
	),
	(value, ctx) => {
		if (
			value.action === "restart" &&
			(!value.youtubeUrl || value.targetingConfirmed !== true)
		)
			ctx.addIssue({
				code: "custom",
				message: "Confirm the video and viewer locations to restart.",
			});
	},
);

export const ShopStatusRequestSchema = strictWire(
	Schema.Struct({
		campaignId: maxWire(minWire(trimWire(Schema.String), 1), 255),
		shopOrderId: maxWire(minWire(trimWire(Schema.String), 1), 255),
		youtubeUrl: optionalWire(maxWire(minWire(trimWire(Schema.String), 1), 500)),
		targetingConfirmed: optionalWire(Schema.Boolean),
		clientRequestId: WireUuid,
		phase: defaultWire(enumWire(["preview", "confirm"]), "preview"),
		expectedCampaignStatus: optionalWire(Schema.String),
	}),
);

export const ShopRestartRequestSchema = extendWire(ShopStatusRequestSchema, {
	youtubeUrl: maxWire(minWire(trimWire(Schema.String), 1), 500),
	targetingConfirmed: Schema.Literal(true),
});

const ShopStatusExpectedSchema = strictWire(
	Schema.Struct({ expectedCampaignStatus: Schema.String }),
);

export const ShopStatusResponseSchema = superRefineWire(
	strictWire(
		Schema.Struct({
			phase: enumWire(["preview", "confirmed"]),
			action: optionalWire(ActionSchema),
			outcome: optionalWire(enumWire(["duplicate", "queued"])),
			currentCampaignStatus: optionalWire(nullableWire(Schema.String)),
			proposed: optionalWire(ShopStatusIntentSchema),
			expected: optionalWire(ShopStatusExpectedSchema),
		}),
	),
	(value, ctx) => {
		if (
			value.phase === "preview"
				? !(value.proposed && value.expected)
				: !(value.action && value.outcome)
		)
			ctx.addIssue({
				code: "custom",
				message: "Incomplete Shop command result.",
			});
	},
);

export const SHOP_PAUSE_CONTRACT = {
	mcp: {
		definition: {
			name: "dynamoi_pause_shop_promotion",
			title: "Pause Shop Promotion",
			description:
				"Preview a Shop promotion pause. Requires editor access and full profile. Inspect the preview with the user, then confirm with the same clientRequestId and expectedCampaignStatus. Existing paid-order, provider and restart safeguards remain authoritative. Restart requires youtubeUrl and targetingConfirmed=true. Queues the existing job; no payment or refund. Reuse the original request ID when reconciling an uncertain result.",
			schema: extendWire(ShopStatusRequestSchema, {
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
			"Full-only explicit user-reviewed Shop status control; no directory expansion.",
	},
	mobile: { responseSchema: ShopStatusResponseSchema },
} as const;

export const SHOP_RESUME_CONTRACT = {
	mcp: {
		definition: {
			name: "dynamoi_resume_shop_promotion",
			title: "Resume Shop Promotion",
			description:
				"Preview a Shop promotion resume. Requires editor access and full profile. Inspect the preview with the user, then confirm with the same clientRequestId and expectedCampaignStatus. Existing paid-order, provider and restart safeguards remain authoritative. Restart requires youtubeUrl and targetingConfirmed=true. Queues the existing job; no payment or refund. Reuse the original request ID when reconciling an uncertain result.",
			schema: extendWire(ShopStatusRequestSchema, {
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
			"Full-only explicit user-reviewed Shop status control; no directory expansion.",
	},
	mobile: { responseSchema: ShopStatusResponseSchema },
} as const;

export const SHOP_RESTART_CONTRACT = {
	mcp: {
		definition: {
			name: "dynamoi_restart_shop_promotion",
			title: "Restart Shop Promotion",
			description:
				"Preview a Shop promotion restart. Requires editor access and full profile. Inspect the preview with the user, then confirm with the same clientRequestId and expectedCampaignStatus. Existing paid-order, provider and restart safeguards remain authoritative. Restart requires youtubeUrl and targetingConfirmed=true. Queues the existing job; no payment or refund. Reuse the original request ID when reconciling an uncertain result.",
			schema: extendWire(ShopRestartRequestSchema, {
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
			"Full-only explicit user-reviewed Shop status control; no directory expansion.",
	},
	mobile: { responseSchema: ShopStatusResponseSchema },
} as const;
