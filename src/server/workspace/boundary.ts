import * as Console from "effect/Console";
import * as Effect from "effect/Effect";
import * as Result from "effect/Result";
import * as Schema from "effect/Schema";
import { object } from "./data";
import { openWorkspaceLink } from "./sdk.adapter";
import { WorkspaceApp } from "./sdk";

export class WorkspaceReadError extends Schema.TaggedError<
	WorkspaceReadError,
	{ readonly brand: unique symbol }
>()("WorkspaceReadError", {
	denial: Schema.optional(Schema.Literals(["account", "tenant"])),
	message: Schema.String,
}) {}

export const unavailable =
	"Dynamoi access is unavailable. Reconnect in your host, then retry.";
const readFailed =
	"This read could not complete. Check your Dynamoi access, then retry.";

// A structured initial denial must clear own context even if host hydration arrives later.
export function initialDenial(
	result: unknown,
): "account" | "tenant" | undefined {
	const response = object(result);
	const code = object(response.structuredContent).code;
	if (
		object(response._meta)["mcp/www_authenticate"] ||
		code === "INSUFFICIENT_SCOPE"
	) {
		return "account";
	}
	return code === "TENANT_ACCESS_DENIED" ? "tenant" : undefined;
}

export function envelope(
	result: unknown,
): Result.Result<Record<string, unknown>, WorkspaceReadError> {
	const response = object(result);
	const body = object(response.structuredContent);
	if (!response.isError && body.status === "success") {
		return Result.succeed(object(body.data));
	}
	const denial = initialDenial(result);
	let message = readFailed;
	if (denial === "account") {
		message = unavailable;
	} else if (denial === "tenant") {
		message = "Artist access is unavailable. Choose another artist.";
	} else if (
		body.code === "RATE_LIMITED" &&
		body.retryable === true &&
		typeof body.retryAfterSeconds === "number" &&
		Number.isInteger(body.retryAfterSeconds) &&
		body.retryAfterSeconds > 0 &&
		body.retryAfterSeconds <= 86_400
	) {
		message = `This read is rate limited. Retry after ${body.retryAfterSeconds} seconds.`;
	}
	return Result.fail(new WorkspaceReadError({ denial, message }));
}

export function errorMessage(error: WorkspaceReadError): string {
	return /^(Artist access|Dynamoi access|This read|Unsupported workspace|This record)/.test(
		error.message,
	)
		? error.message
		: readFailed;
}

export const sdkReadError = () =>
	new WorkspaceReadError({ message: readFailed });

export const openLinkMessage = Effect.fn("Workspace.openLinkMessage")(
	function* (url: string) {
		const app = yield* WorkspaceApp;
		const result = yield* Effect.result(openWorkspaceLink(app, { url }));
		if (Result.isSuccess(result) && !result.success.isError) {
			return "Public Smart Link opened through your host.";
		}
		if (Result.isFailure(result)) {
			yield* Console.error(
				"Workspace host could not open the public link",
				result.failure.cause,
			);
		}
		return "The host could not open this link. Copy the displayed public URL to open it yourself.";
	},
);
