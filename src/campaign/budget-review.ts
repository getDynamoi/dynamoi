// @generated from shared public contracts. Do not edit.
import { NonNegativeInteger } from "../integer-wire.js";
import * as Schema from "effect/Schema";
import {
	enumWire,
	lengthWire,
	maxWire,
	minWire,
	nullableWire,
	optionalWire,
} from "../wire-schema.js";

/** Historical MCP result excludes native-only refusal metadata. */
export const McpTotalRaiseResultSchema = Schema.Struct({
	chargeTodayCents: optionalWire(NonNegativeInteger),
	code: optionalWire(
		enumWire([
			"budget_limit",
			"changed",
			"currency_unsupported",
			"flight_paused",
			"payment_method_required",
			"retry_after_midnight",
			"support",
		]),
	),
	consentCopy: optionalWire(Schema.String),
	consentCopyHash: optionalWire(Schema.String),
	consentVersion: optionalWire(Schema.String),
	message: optionalWire(Schema.String),
	minimumTopUpCents: optionalWire(NonNegativeInteger),
	newBudgetCents: optionalWire(Schema.Finite.check(Schema.isInt())),
	newEndDate: optionalWire(Schema.String),
	paymentMethodDisplayName: optionalWire(Schema.String),
	planIdentity: optionalWire(Schema.String),
	status: enumWire(["refused", "standard", "ready", "applied", "reconciling"]),
});

/** The shared DAILY writer's customer funding review; null funding needs no collection preview. */
export const MobileDailyBudgetReviewSchema = Schema.Struct({
	reviewIdentity: Schema.String.check(
		Schema.isPattern(/^[a-f0-9]{64}$/, {
			toJsonSchema: () => ({ pattern: /^[a-f0-9]{64}$/.source }),
		}),
	),
	status: enumWire(["ready", "refused"]),
	currency: lengthWire(Schema.String, 3),
	currencyExponent: maxWire(minWire(Schema.Finite.check(Schema.isInt()), 0), 3),
	funding: nullableWire(
		Schema.Struct({
			coveredByCurrentAuthority: Schema.Boolean,
			firstWindow: Schema.Boolean,
			requiredMinor: NonNegativeInteger,
			existingFundsMinor: NonNegativeInteger,
			collectionMinor: NonNegativeInteger,
			minimumTopUpMinor: NonNegativeInteger,
			refusal: nullableWire(
				enumWire([
					"card_collection_closed",
					"credit_review_required",
					"payment_method_required",
				]),
			),
			formatted: Schema.Struct({
				required: Schema.String,
				existingFunds: Schema.String,
				collection: Schema.String,
				minimumTopUp: Schema.String,
			}),
		}),
	),
});

/** @public Published by the standalone SDK. */
export type MobileDailyBudgetReview =
	(typeof MobileDailyBudgetReviewSchema)["Type"];
