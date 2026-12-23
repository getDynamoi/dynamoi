// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import { PositiveInteger } from "../integer-wire.js";
import * as Schema from "effect/Schema";
import {
	WireUuid,
	lengthWire,
	optionalWire,
	formatWire,
} from "../wire-schema.js";

/** @public Published npm API of `@dynamoi/mcp/billing/funding-checkout`; external consumers may import it. */
export const DynamoiAddCampaignFundsInputSchema = strictStruct({
	amountMinor: PositiveInteger,
	artistId: formatWire(Schema.String, WireUuid),
	confirm: optionalWire(Schema.Boolean),
	currency: optionalWire(lengthWire(Schema.String, 3)),
	requestId: formatWire(Schema.String, WireUuid),
});

export const FUNDING_CHECKOUT_CONTRACT = {
	capabilityId: "campaign_actions",
	kind: "command",
	version: 1,
	mcp: {
		definition: {
			description:
				"Create the same unpaid Stripe Checkout the dashboard's Add funds button creates, in the artist's bound currency, and return its URL for the user to open and pay. Call it first WITHOUT confirm to get the exact amount and currency; show both to the user and obtain their explicit approval, then call again with confirm=true, that currency, the same amountMinor and the same requestId (retrying within 24 hours returns the same session; once a payment exists for that requestId, or after a day, use a new requestId). This never charges anyone or records a deposit: dynamoi_get_billing reports the exact deposit outcome in prefundPayments.detail and separately reports accountFundingHold. A confirmed deposit does not establish spendability or release a hold; an internal funding adjustment does not prove a cash refund. Refused when funding is on hold, billing setup is required, the amount is outside the allowed range or the currency is not live.",
			destructiveHint: false,
			idempotentHint: true,
			name: "dynamoi_add_campaign_funds",
			openWorldHint: true,
			readOnlyHint: false,
			schema: DynamoiAddCampaignFundsInputSchema,
			title: "Add Campaign Funds",
			profiles: { full: "advertised", directory: "excluded" },
		},
		scopes: ["dynamoi:read", "dynamoi:mcp.full"],
		directoryReason: "Existing full-profile hosted Checkout handoff.",
	},
} as const;
