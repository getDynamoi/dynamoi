// @generated from shared public contracts. Do not edit.
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import * as SchemaGetter from "effect/SchemaGetter";
import * as SchemaIssue from "effect/SchemaIssue";

export class WireSchemaError extends Schema.TaggedError<
	WireSchemaError,
	{ readonly brand: unique symbol }
>()("WireSchemaError", { message: Schema.String }) {}

/** Callbacks and property reads may throw even when the input shape is valid. */
export function tryTransform<Input, Output>(
	transform: (input: Input) => Output,
) {
	return SchemaGetter.transformEffect<Output, Input>((input, options) =>
		Effect.try({
			try: () => transform(input),
			catch: (cause) =>
				Object.defineProperty(
					new SchemaIssue.InvalidValue(
						{ message: "Invalid input" },
						input,
						options,
					),
					"cause",
					{ value: cause },
				),
		}),
	);
}
