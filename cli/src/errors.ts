import { Effect, Schema } from "effect";

export class CliError extends Schema.TaggedError<
	CliError,
	{ readonly brand: unique symbol }
>()("CliError", { message: Schema.String }) {}

export const errorMessage = (error: unknown): string =>
	error instanceof Error ? error.message : String(error);

export const cliError = (message: string): CliError =>
	new CliError({ message });

export const fromError = (error: unknown): CliError =>
	cliError(errorMessage(error));

export const parseJson = (text: string): Effect.Effect<unknown, CliError> =>
	Effect.try({ try: (): unknown => JSON.parse(text), catch: fromError });

export const fromHttpError = (
	// @effect-diagnostics-next-line unstableApiUsage:off -- Pinned Effect 4.2 native HTTP boundary; wire and scoped lifetime fixtures cover this API.
	error: import("effect/http/HttpClientError").HttpClientError,
): CliError => fromError(error.cause ?? error);
