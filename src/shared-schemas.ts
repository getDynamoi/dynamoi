// @generated from shared public contracts. Do not edit.
import * as Schema from "effect/Schema";
import {
	WireUuid,
	enumWire,
	refineWire,
	type WireRefinementContext,
	formatWire,
	maxWire,
	optionalWire,
	trimWire,
} from "./wire-schema.js";

export const UserIntentSummarySchema = optionalWire(
	maxWire(trimWire(Schema.String), 500),
);
export const ClientRequestIdSchema = optionalWire(
	formatWire(Schema.String, WireUuid),
);

const ExpectedCampaignStatusEnum = enumWire([
	"AWAITING_SMART_LINK",
	"ACTIVE",
	"ARCHIVED",
	"CONTENT_VALIDATION",
	"DEPLOYING",
	"ENDED",
	"FAILED",
	"PAUSED",
	"READY_FOR_REVIEW",
	"SUBSCRIPTION_PAUSED",
]);

export const OptionalCampaignStatusSchema = optionalWire(
	ExpectedCampaignStatusEnum,
);

export const IsoDateSchema = Schema.String.check(
	Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/, {
		toJsonSchema: () => ({ pattern: /^\d{4}-\d{2}-\d{2}$/.source }),
	}),
);

export function isValidCalendarDate(value: string): boolean {
	const date = new Date(`${value}T00:00:00.000Z`);
	return (
		Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
	);
}

export const IsoCalendarDateSchema = refineWire(
	IsoDateSchema,
	isValidCalendarDate,
	{
		message: "must be a valid calendar date",
	},
);

/** Keep custom issues uniform, including nested indexes and root-level errors. */
export function addWireIssue(
	context: WireRefinementContext,
	message: string,
	...path: (string | number)[]
) {
	context.addIssue({
		code: "custom",
		message,
		...(path.length > 0 ? { path } : {}),
	});
}
