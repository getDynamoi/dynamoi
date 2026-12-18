import * as Schema from "effect/Schema";

export class McpServerConfigurationError extends Schema.TaggedError<
	McpServerConfigurationError,
	{ readonly brand: unique symbol }
>()("McpServerConfigurationError", { message: Schema.String }) {}

export class McpObserverErrorSnapshot extends Schema.TaggedError<
	McpObserverErrorSnapshot,
	{ readonly brand: unique symbol }
>()("McpObserverErrorSnapshot", {
	message: Schema.String,
	originalName: Schema.optionalKey(Schema.String),
}) {
	override get name(): string {
		return this.originalName ?? "Error";
	}
}
