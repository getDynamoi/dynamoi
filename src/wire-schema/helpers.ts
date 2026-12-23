// @generated from shared public contracts. Do not edit.
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import * as SchemaGetter from "effect/SchemaGetter";
import * as SchemaIssue from "effect/SchemaIssue";
import * as SchemaParser from "effect/SchemaParser";
import type { WireValidationError } from "../wire-validation.js";
import { WireSchemaError } from "./errors.js";
import { wireProjection } from "./json-schema.js";

type InternalIssue = ConstructorParameters<
	typeof WireValidationError
>[0][number];
type InternalParseResult<T> =
	| { success: true; data: T }
	| { success: false; error: { issues: readonly InternalIssue[] } };
type InternalWireSchema<T = unknown> =
	| { safeParse(value: unknown): InternalParseResult<T> }
	| Schema.Codec<T, unknown>;

export type InternalCheckOptions =
	| string
	| {
			readonly message?: string | undefined;
			readonly error?: string | undefined;
			readonly path?: readonly PropertyKey[] | undefined;
	  };

export function checkMessage(
	options: InternalCheckOptions | undefined,
	fallback: string,
): string {
	return typeof options === "string"
		? options
		: (options?.message ?? options?.error ?? fallback);
}

export function safeParseWireImpl<T>(
	schema: InternalWireSchema<T>,
	input: unknown,
): InternalParseResult<T> {
	if ("safeParse" in schema) return schema.safeParse(input);
	const standard = Schema.toStandardSchemaV1(schema, {
		parseOptions: { errors: "all" },
	});
	const result = standard["~standard"].validate(input);
	if (result instanceof Promise)
		throw new WireSchemaError({
			message: "Wire schemas must decode synchronously without services",
		});
	return result.issues
		? { success: false, error: { issues: result.issues } }
		: { success: true, data: result.value };
}

/** Keep the original JS codec and facade; the native JSON link omits undefined keys. */
export function withOptionalJsonEncoding<
	S extends Schema.Constraint,
	Original extends Schema.Top,
>(schema: S, original: Original): Original {
	const input = Schema.optionalKey(
		Schema.declareConstructor<unknown>()(
			[schema],
			() => (value) => Effect.succeed(value),
			{
				toCodecJson: ([encoded]) =>
					Schema.link<S["Encoded"] | undefined>()(
						Schema.optionalKey(Schema.toCodecJson(encoded)),
						{
							decode: SchemaGetter.passthrough({ strict: false }),
							encode: SchemaGetter.transformOptional(
								(value: Option.Option<S["Encoded"] | undefined>) =>
									Option.filter(
										value,
										(item): item is S["Encoded"] => item !== undefined,
									),
							),
						},
					),
			},
		),
	);
	const composed = input.pipe(Schema.decodeTo(original));
	return Schema.make<Original>(composed.ast, original);
}

/** Validate only this object's keys before parsing; nested strip/strict owners stay independent. */
export function strictWireImpl<S extends Schema.Top>(schema: S): S {
	const ast = schema.ast;
	if (ast._tag !== "Objects")
		throw new WireSchemaError({
			message: "Strict wire schemas require an object",
		});
	const keys = new Set(ast.propertySignatures.map((property) => property.name));
	const rawKeys = (value: unknown) => {
		if (typeof value !== "object" || value === null || Array.isArray(value))
			return "Expected an object";
		const extra = Object.keys(value).filter((key) => !keys.has(key));
		return extra.length === 0 || "Unrecognized keys: " + extra.join(", ");
	};
	const input = Schema.Unknown.check(Schema.makeFilter(rawKeys));
	const checked = input.pipe(
		Schema.decodeTo(
			Schema.annotate<S>({
				additionalProperties: false,
				...(ast.propertySignatures.length === 0
					? { "x-dynamoi-empty-object": true }
					: {}),
			})(schema),
		),
	);
	const original = Schema.make<S>(checked.ast, schema);
	const nativeInput = Schema.declareConstructor<unknown>()(
		[schema],
		() => (value) => Effect.succeed(value),
		{
			toCodecJson: ([encoded]) => {
				const wireKeys = [...keys].filter(
					(key): key is string => typeof key === "string",
				);
				const canonical = Schema.toCodecJson(encoded);
				const json = Schema.Json.check(
					Schema.makeFilter(rawKeys, {
						representation: {
							id: "@dynamoi/mcp/StrictWire",
							payload: { keys: wireKeys },
							schemas: [Schema.toEncoded(canonical).ast],
						},
						toJsonSchema: ({ schemas }) => {
							const structure = schemas[0];
							if (structure === undefined)
								throw new WireSchemaError({
									message:
										"Strict wire representation is missing its object schema",
								});
							return {
								allOf: [structure],
								type: "object",
								...(wireKeys.length
									? { propertyNames: { enum: wireKeys } }
									: { maxProperties: 0 }),
							};
						},
					}),
				);
				return Schema.link<unknown>()(json, {
					decode: SchemaGetter.passthrough({ strict: false }),
					encode: SchemaGetter.transformEffect(
						SchemaParser.encodeUnknownEffect(canonical),
					),
				});
			},
		},
	);
	const composed = nativeInput.pipe(Schema.decodeTo(original));
	return Schema.make<S>(composed.ast, original);
}

/** A value Number() throws on (a symbol) is not a numeric input. */
export const coerceNumber = Option.liftThrowable((input: unknown) =>
	Number(input),
);

export function isWireRecord(
	input: unknown,
): input is Record<PropertyKey, unknown> {
	if (typeof input !== "object" || input === null || Array.isArray(input))
		return false;
	const constructor = (input as { constructor?: unknown }).constructor;
	if (typeof constructor !== "function") return true;
	const prototype: unknown = constructor.prototype;
	return (
		typeof prototype === "object" &&
		prototype !== null &&
		Object.hasOwn(prototype, "isPrototypeOf")
	);
}

export function fromLegacyWireImpl<T, Encoded = unknown>(source: {
	readonly _input?: Encoded;
	safeParse(input: unknown): InternalParseResult<T>;
}) {
	return Schema.declareConstructor<T, Encoded>()(
		[],
		() => (input, ast, options) => {
			const result = source.safeParse(input);
			if (result.success) return Effect.succeed(result.data);
			const issues = result.error.issues.map(
				(issue) =>
					new SchemaIssue.Pointer(
						(issue.path ?? []).map((part) =>
							typeof part === "object" ? part.key : part,
						),
						new SchemaIssue.InvalidValue(
							{ message: issue.message },
							input,
							options,
						),
					),
			);
			const first =
				issues[0] ??
				new SchemaIssue.InvalidValue(
					{ message: "Invalid input" },
					input,
					options,
				);
			return Effect.fail(
				new SchemaIssue.Composite(
					ast,
					[first, ...issues.slice(1)],
					input,
					options,
				),
			);
		},
		{ toCodecJson: () => undefined },
	).annotate({ "x-dynamoi-external-schema": wireProjection(source) });
}
