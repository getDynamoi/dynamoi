import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import {
	RetainedCampaignOutputEnvelopeSchema,
	UpdateCampaignOutputEnvelopeSchema,
	safeParseWire,
	type WireSchema,
} from "../../schemas.js";
import type { ResultEnvelope, UpdateCampaignData } from "../../types.js";
import type { McpHostFailure } from "../effect-boundary.entrypoint.js";
import { McpObserverErrorSnapshot } from "./errors.js";

/** Longest a tool response waits for the host's observer before answering. */
export const DEFAULT_OBSERVER_TIMEOUT_MS = 3000;

export type ToolObservation = {
	durationMs: number;
	error?: unknown;
	result?: unknown;
	toolName: string;
};

type NormalizedEnvelope = object | string | number | boolean | null | undefined;
const RECOVERY_METADATA_FIELDS = [
	"draftId",
	"failureStage",
	"screeningResult",
	"code",
	"field",
	"nextAction",
	"prerequisite",
	"retryable",
	"retryAfterSeconds",
] as const;

function normalizeKnownErrorRecovery(
	envelope: unknown,
	toolName: string,
	mutatingToolNames: ReadonlySet<string>,
): NormalizedEnvelope {
	if (
		envelope === null ||
		envelope === undefined ||
		typeof envelope === "string" ||
		typeof envelope === "number" ||
		typeof envelope === "boolean"
	) {
		return envelope;
	}
	if (typeof envelope !== "object" || Array.isArray(envelope)) {
		return typeof envelope === "object" ? envelope : null;
	}
	let record = envelope as Record<string, unknown>;
	if (record["status"] !== "error") {
		return record;
	}
	if (toolName === "dynamoi_update_campaign" && "commandAdmission" in record) {
		const { commandAdmission: _commandAdmission, ...publicRecord } = record;
		record = publicRecord;
	}
	if (
		record["kind"] !== "unknown" ||
		!mutatingToolNames.has(toolName) ||
		RECOVERY_METADATA_FIELDS.some((field) => record[field] !== undefined) ||
		typeof record["message"] !== "string"
	)
		return record;
	// The host supplies typed recovery. Unknown writes always require a status check.
	return {
		...record,
		code: "UNKNOWN_EFFECT",
		nextAction: {
			kind: "read_status",
			reason:
				"Inspect the existing operation or resource identity before retrying.",
		},
		prerequisite:
			"The existing operation or resource identity must be inspected before replaying.",
		retryable: false,
	};
}

/**
 * Runs the host observer without letting it change or delay a tool result.
 * Throws, rejections and hangs are all absorbed: a hung observer is abandoned
 * after the timeout and any late rejection is swallowed, so it can never
 * become an unhandled rejection or a second outcome.
 */
export const runObserverBounded = (
	observe: () => Effect.Effect<void, McpHostFailure>,
	timeoutMs: number,
) =>
	Effect.suspend(observe).pipe(
		Effect.ignoreCause,
		Effect.timeoutOption(timeoutMs),
		Effect.asVoid,
	);

// Observers see a thrown value without being able to break it: any throwing step,
// including a proxy's instanceof trap or a custom error accessor, is skipped.
const cloneForObserver = Option.liftThrowable((value: unknown): unknown =>
	structuredClone(value),
);
const isErrorValue = Option.liftThrowable(
	(value: object): value is Error => value instanceof Error,
);
const readErrorText = (error: Error, key: "name" | "message" | "stack") =>
	Option.filter(
		Option.liftThrowable((): unknown => error[key])(),
		(text): text is string => typeof text === "string",
	);

export function snapshotForObserver(value: unknown) {
	const cloned = cloneForObserver(value);
	if (Option.isSome(cloned)) {
		return cloned.value;
	}
	if (
		value === null ||
		(typeof value !== "object" && typeof value !== "function")
	) {
		return value;
	}
	if (Option.getOrElse(isErrorValue(value), () => false)) {
		const error = value as Error;
		const nameText = readErrorText(error, "name");
		const messageText = readErrorText(error, "message");
		const stackText = readErrorText(error, "stack");
		const snapshot = new McpObserverErrorSnapshot({
			message: Option.getOrElse(
				messageText,
				() => "The thrown error could not be cloned for observation.",
			),
			...(Option.isSome(nameText) ? { originalName: nameText.value } : {}),
		});
		if (Option.isSome(stackText)) {
			snapshot.stack = stackText.value;
		}
		return snapshot;
	}
	return {
		kind: "unknown",
		message: "The thrown value could not be cloned for observation.",
	};
}

type ValidatedEnvelope = (
	ResultEnvelope<unknown> | ResultEnvelope<UpdateCampaignData>
) &
	Record<string, unknown>;
function asTextResult(envelope: ValidatedEnvelope) {
	const body = envelope;
	const isToolError = body?.["status"] === "error";
	const data = isToolError ? undefined : body?.["data"];
	const text = isToolError
		? body?.["message"]
		: data && typeof data === "object"
			? (data as Record<string, unknown>)["summary"]
			: undefined;
	const plainText =
		typeof text === "string" &&
		text.trim() &&
		!(
			data &&
			typeof data === "object" &&
			(("analytics" in data && data.analytics) ||
				("artistSettings" in data && data.artistSettings) ||
				("deploymentStatus" in data && data.deploymentStatus))
		)
			? text
			: JSON.stringify(envelope);
	type McpToolCallResult = {
		content: Array<{
			text: string;
			type: "text";
		}>;
		structuredContent: ValidatedEnvelope;
		isError?: boolean;
	};
	const result: McpToolCallResult = {
		content: [{ text: plainText, type: "text" as const }],
		structuredContent: envelope,
	};
	if (isToolError) {
		result.isError = true;
	}
	return result;
}

export function buildInvalidToolOutputEnvelope(
	toolName: string,
): ResultEnvelope<never> {
	return {
		code: "OUTPUT_INVALID",
		kind: "validation",
		message: `Tool ${toolName} returned an invalid result shape.`,
		nextAction: {
			kind: "read_status",
			reason: "Inspect the existing operation identity before retrying.",
		},
		prerequisite:
			"The existing operation or resource identity must be inspected before replaying.",
		retryable: false,
		status: "error",
	};
}

// Only a receipt read from storage can use the legacy partial shape. A new
// adapter result with identical JSON must still satisfy the live contract.
const retainedPartials = new WeakSet<object>();
export function decodeRetainedCampaignEnvelope(
	value: unknown,
	toolName: string,
): Awaited<
	ReturnType<import("../create-server.js").Phase3Adapter["updateCampaign"]>
> {
	const isReceipt = (
		input: unknown,
	): input is ReturnType<typeof decodeRetainedCampaignEnvelope> =>
		safeParseWire(RetainedCampaignOutputEnvelopeSchema, input).success;
	if (!isReceipt(value)) return buildInvalidToolOutputEnvelope(toolName);
	if (value.status === "partial_success" && value.message === undefined)
		retainedPartials.add(value);
	return value;
}

// A native tool must validate before reporting its outcome. Keep its finalized
// result local to this dispatch. SDK adapters and early refusals use the same
// check on return if the host did not already finalize that exact envelope.
export const NativeToolOutput = Context.Reference<
	| ((envelope: unknown) => ReturnType<typeof buildValidatedTextResult>)
	| undefined
>("@dynamoi/mcp/NativeToolOutput", { defaultValue: () => undefined });

export function buildValidatedTextResult(
	options: {
		envelope: unknown;
		outputSchema: WireSchema;
		toolName: string;
	},
	mutatingToolNames: ReadonlySet<string>,
) {
	const envelope = normalizeKnownErrorRecovery(
		options.envelope,
		options.toolName,
		mutatingToolNames,
	);
	const replay =
		options.outputSchema === UpdateCampaignOutputEnvelopeSchema &&
		typeof envelope === "object" &&
		envelope !== null &&
		retainedPartials.has(envelope);
	const codec = replay
		? RetainedCampaignOutputEnvelopeSchema
		: options.outputSchema;
	const valid = (value: unknown): value is ValidatedEnvelope =>
		typeof value === "object" &&
		value !== null &&
		"status" in value &&
		safeParseWire(codec, value).success;
	if (!valid(envelope)) {
		return asTextResult(buildInvalidToolOutputEnvelope(options.toolName));
	}
	// Keep client extensions and original spellings that a decoder can project away.
	return asTextResult(envelope);
}
