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
	superRefineWire,
	trimWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

const ActionSchema = enumWire(["pause", "resume", "restart"]);

/** @public Published by the standalone SDK. */
export const ShopStatusIntentSchema = superRefineWire(
	strictStruct({
		campaignId: maxWire(minWire(trimWire(Schema.String), 1), 255),
		shopOrderId: maxWire(minWire(trimWire(Schema.String), 1), 255),
		action: ActionSchema,
		youtubeUrl: optionalWire(maxWire(minWire(trimWire(Schema.String), 1), 500)),
		targetingConfirmed: optionalWire(Schema.Boolean),
	}),
	(value, ctx) => {
		if (
			value.action === "restart" &&
			(!value.youtubeUrl || value.targetingConfirmed !== true)
		)
			addWireIssue(ctx, "Confirm the video and viewer locations to restart.");
	},
);

/** @public Published by the standalone SDK. */
export const ShopStatusRequestSchema = strictStruct({
	campaignId: maxWire(minWire(trimWire(Schema.String), 1), 255),
	shopOrderId: maxWire(minWire(trimWire(Schema.String), 1), 255),
	youtubeUrl: optionalWire(maxWire(minWire(trimWire(Schema.String), 1), 500)),
	targetingConfirmed: optionalWire(Schema.Boolean),
	clientRequestId: WireUuid,
	phase: defaultWire(enumWire(["preview", "confirm"]), "preview"),
	expectedCampaignStatus: optionalWire(Schema.String),
});

/** @public Published by the standalone SDK. */
export const ShopRestartRequestSchema = extendWire(ShopStatusRequestSchema, {
	youtubeUrl: maxWire(minWire(trimWire(Schema.String), 1), 500),
	targetingConfirmed: Schema.Literal(true),
});

const ShopStatusExpectedSchema = strictStruct({
	expectedCampaignStatus: Schema.String,
});

/** @public Published by the standalone SDK. */
export const ShopStatusResponseSchema = superRefineWire(
	strictStruct({
		phase: enumWire(["preview", "confirmed"]),
		action: optionalWire(ActionSchema),
		outcome: optionalWire(enumWire(["duplicate", "queued"])),
		currentCampaignStatus: optionalWire(nullableWire(Schema.String)),
		proposed: optionalWire(ShopStatusIntentSchema),
		expected: optionalWire(ShopStatusExpectedSchema),
	}),
	(value, ctx) => {
		if (
			value.phase === "preview"
				? !(value.proposed && value.expected)
				: !(value.action && value.outcome)
		)
			addWireIssue(ctx, "Incomplete Shop command result.");
	},
);

function statusContract<
	const A extends "pause" | "resume" | "restart",
	const T extends string,
	S,
>(action: A, title: T, schema: S) {
	return {
		mcp: {
			definition: {
				name: `dynamoi_${action}_shop_promotion`,
				title: title,
				description: `Preview a Shop promotion ${action}. Requires editor access and full profile. Inspect the preview with the user, then confirm with the same clientRequestId and expectedCampaignStatus. Existing paid-order, provider and restart safeguards remain authoritative. Restart requires youtubeUrl and targetingConfirmed=true. Queues the existing job; no payment or refund. Reuse the original request ID when reconciling an uncertain result.`,
				schema,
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
}

const artist = { artistId: maxWire(minWire(Schema.String, 1), 255) };
export const SHOP_PAUSE_CONTRACT = statusContract(
	"pause",
	"Pause Shop Promotion",
	extendWire(ShopStatusRequestSchema, artist),
);
export const SHOP_RESUME_CONTRACT = statusContract(
	"resume",
	"Resume Shop Promotion",
	extendWire(ShopStatusRequestSchema, artist),
);
/** @public Shared with the standalone SDK projection. */
export const SHOP_RESTART_CONTRACT = statusContract(
	"restart",
	"Restart Shop Promotion",
	extendWire(ShopRestartRequestSchema, artist),
);
