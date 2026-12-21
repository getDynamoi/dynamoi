import { Effect, Schema } from "effect";

export class CliError extends Schema.TaggedError<
	CliError,
	{ readonly brand: unique symbol }
>()("CliError", { message: Schema.String }) {}

export const errorMessage = (error: unknown): string =>
	typeof error === "string"
		? error
		: typeof error === "object" &&
			  error !== null &&
			  "message" in error &&
			  typeof error.message === "string"
			? error.message
			: "Command failed";

export const cliError = (message: string): CliError =>
	new CliError({ message });

export const fromError = (error: unknown): CliError =>
	cliError(errorMessage(error));

export const parseJson = (text: string): Effect.Effect<unknown, CliError> =>
	Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))(text).pipe(
		Effect.mapError(fromError),
	);

export const fromHttpError = (
	error: import("effect/http/HttpClientError").HttpClientError,
): CliError => fromError(error.cause ?? error);
