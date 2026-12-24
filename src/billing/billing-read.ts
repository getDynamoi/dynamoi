// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import {
	enumWire,
	WireUuid,
	maxWire,
	minWire,
	optionalWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

const DynamoiGetBillingInputSchema = strictStruct({
	action: optionalWire(enumWire(["summary", "native_commerce"])),
	artistId: formatWire(Schema.String, WireUuid),
	format: optionalWire(enumWire(["json", "summary"])),
	onboardingAttemptId: optionalWire(
		maxWire(minWire(trimWire(Schema.String), 1), 120),
	),
});

const billingHead =
	"Use action=native_commerce for the native commerce projection (read-only; no subscription changes or invoices). Use this when the user asks about billing state, credit balance, promo limits, subscription status, campaign-fund deposits, or whether billing blocks launches for one artist. A scheduled cancellation blocks new submissions immediately, even while paid access remains. Check campaign readiness before launch. This is a read-only status check; it does not create checkout links or collect payment. paymentMethod contains only the shared masked display details (brand or bank, type, last four digits and expiry); null means details are unavailable, not proof that no method exists. Use prefundPayments.detail for each deposit: pending = Deposit pending; action_required = Payment action required; failed = Deposit failed; confirmed = Deposit confirmed; adjusted = Funding adjustment recorded; refunded = Deposit refunded; partly_refunded = Deposit partly refunded; returned = Payment returned; disputed = Payment disputed; unavailable = Deposit status unavailable. refundAmountMinor is the proved cash refund in that deposit currency's minor units; use currencyExponent when formatting it. Never infer a cash refund from an internal adjustment or the legacy state alias. accountFundingHold is separate: 'Campaign funds are on hold. Visit https://dynamoi.com/support for help.' Deposit confirmation does not establish spendability or release a hold. A Checkout link alone is never a deposit.";

const billingTail =
	" Do not use this for campaign analytics or platform connection troubleshooting.";

const billingFunds =
	" For a voluntary deposit, use dynamoi_add_campaign_funds when available or open Billing → Add funds for the artist at https://dynamoi.com/dashboard. Use Billing → Manage plan for an existing subscription. Check the status again after any change.";

export const BILLING_READ_MCP = {
	descriptions: { full: billingHead + billingFunds + billingTail },
	definition: {
		description: billingHead + billingTail,
		destructiveHint: false,
		name: "dynamoi_get_billing",
		openWorldHint: false,
		readOnlyHint: true,
		schema: DynamoiGetBillingInputSchema,
		title: "Check billing and campaign credit",
		profiles: { full: "advertised", directory: "advertised" },
	},
	scopes: ["dynamoi:read", "dynamoi:billing.read"],
	directoryReason:
		"Existing read-only billing status and native commerce projection; subscription and invoice management remain user-present.",
} as const;
