import * as Cause from "effect/Cause";
import * as Effect from "effect/Effect";
import * as Exit from "effect/Exit";
import * as Schema from "effect/Schema";
import { failureText } from "../failure-text.js";

/** Retains the original host rejection for SDK protocol handling and reporting. */
export class McpHostFailure extends Schema.TaggedError<
	McpHostFailure,
	{ readonly brand: unique symbol }
>()("McpHostFailure", { cause: Schema.Unknown }) {
	override get message() {
		return `MCP host call failed: ${failureText(this.cause)}`;
	}
}

export const runMcpHostEffect = <A, E>(
	effect: Effect.Effect<A, E>,
	signal?: AbortSignal,
): Promise<A> =>
	Effect.runPromiseExit(effect, signal ? { signal } : undefined).then(
		(exit) => {
			if (Exit.isSuccess(exit)) return exit.value;
			throw mcpHostCause(exit.cause);
		},
	);

export function mcpHostCause<E>(cause: Cause.Cause<E>): unknown {
	const error = Cause.squash(cause);
	return error instanceof McpHostFailure ? error.cause : error;
}

export type McpHostRunner = <A, E>(
	effect: Effect.Effect<A, E>,
	signal?: AbortSignal,
) => Promise<A>;
