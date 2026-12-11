import {
	enumWire,
	nullableWire,
	lengthWire,
	maxWire,
	minWire,
	WireUuid,
	optionalWire,
	strictWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const ResumeFundingDataSchema = Schema.Struct({
	appliedCreditsCents: Schema.Finite.check(Schema.isInt()).check(
		Schema.isGreaterThanOrEqualTo(0),
	),
	appliedCreditsMinor: optionalWire(
		Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThanOrEqualTo(0)),
	),
	budgetCents: Schema.Finite.check(Schema.isInt()).check(
		Schema.isGreaterThanOrEqualTo(0),
	),
	budgetMinor: optionalWire(
		Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThanOrEqualTo(0)),
	),
	consent: nullableWire(
		Schema.Struct({
			copy: minWire(Schema.String, 1),
			copyHash: minWire(Schema.String, 1),
			version: minWire(Schema.String, 1),
		}),
	),
	/** The current funded window already covers this budget. */
	coveredByFundedWindow: Schema.Boolean,
	currency: lengthWire(Schema.String, 3),
	currencyExponent: optionalWire(
		maxWire(minWire(Schema.Finite.check(Schema.isInt()), 0), 3),
	),
	deliveryWindowCents: Schema.Finite.check(Schema.isInt()).check(
		Schema.isGreaterThanOrEqualTo(0),
	),
	deliveryWindowMinor: optionalWire(
		Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThanOrEqualTo(0)),
	),
	/** The first window: the rest of today plus all of tomorrow. */
	firstWindow: Schema.Boolean,
	formatted: Schema.Struct({
		appliedCredits: Schema.String,
		budget: Schema.String,
		deliveryWindow: Schema.String,
		netImmediateCharge: Schema.String,
	}),
	isTotal: Schema.Boolean,
	netImmediateChargeCents: Schema.Finite.check(Schema.isInt()).check(
		Schema.isGreaterThanOrEqualTo(0),
	),
	netImmediateChargeMinor: optionalWire(
		Schema.Finite.check(Schema.isInt()).check(Schema.isGreaterThanOrEqualTo(0)),
	),
	paymentMethod: nullableWire(
		Schema.Struct({
			brand: nullableWire(Schema.String),
			displayName: Schema.String,
			last4: nullableWire(Schema.String),
		}),
	),
	/** The engine would refuse this resume without charging. */
	refusal: nullableWire(
		enumWire([
			"card_collection_closed",
			"credit_review_required",
			"payment_method_required",
		]),
	),
});

export const CAMPAIGN_RESUME_FUNDING_CONTRACT = {
	capabilityId: "campaign_resume_funding",
	kind: "query",
	mcp: {
		definition: {
			description:
				"Read the existing campaign's resume funding breakdown: campaign budget, funded-window coverage, usable credits, immediate charge, payment method, and refusal. Amounts carry their commercial currency and minor-unit exponent. This read never reserves funds, authorizes collection or resumes delivery. A refusal is not a zero-charge approval. Use dynamoi_update_campaign to resume only when the user requests it.",
			destructiveHint: false,
			name: "dynamoi_get_resume_funding",
			openWorldHint: true,
			readOnlyHint: true,
			title: "Get Resume Funding",
			profiles: { directory: "excluded", full: "advertised" },
			schema: strictWire(
				Schema.Struct({
					campaignId: formatWire(Schema.String, WireUuid),
					format: optionalWire(enumWire(["json", "summary"])),
				}),
			),
		},
		directoryReason:
			"Funding previews remain outside the reviewed directory profile.",
		scopes: ["dynamoi:read", "dynamoi:billing.read"],
	},
	version: 1,
} as const;
