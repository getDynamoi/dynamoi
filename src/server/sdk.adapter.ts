import * as Effect from "effect/Effect";
import { McpHostFailure } from "./effect-boundary.entrypoint.js";

// Interruptibility belongs to the SDK operation: connection and modern dispatch must settle.
export function sdkCall<A>(run: () => PromiseLike<A>) {
	return Effect.tryPromise({
		try: run,
		catch: (cause) => new McpHostFailure({ cause }),
	});
}

/** Lifts the legacy Phase3Adapter at the SDK callback, while native calls stay in the fiber. */
export const invokeMcpAdapter = <A, E = never>(
	invoke: () => Promise<A> | Effect.Effect<A, E>,
): Effect.Effect<A, E | McpHostFailure> =>
	Effect.suspend<A, E | McpHostFailure, never>(() => {
		const result = invoke();
		return Effect.isEffect(result)
			? result
			: sdkCall(() => result).pipe(Effect.uninterruptible);
	});
