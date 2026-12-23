// @generated from shared public contracts. Do not edit.
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import * as SchemaGetter from "effect/SchemaGetter";
import * as SchemaIssue from "effect/SchemaIssue";
import {
	checkMessage,
	coerceNumber,
	isWireRecord,
	safeParseWireImpl,
} from "./helpers.js";
import { wireProjection } from "./json-schema.js";

export type CheckOptionsShape =
	| string
	| {
			readonly message?: string | undefined;
			readonly error?: string | undefined;
			readonly path?: readonly PropertyKey[] | undefined;
	  };

export type RefinementContextShape = {
	addIssue(issue: {
		readonly message?: string | undefined;
		readonly path?: readonly PropertyKey[] | undefined;
		readonly [key: string]: unknown;
	}): void;
};

export function coercedWireNumberImpl<
	S extends Schema.Constraint & { Type: number },
>(schema: S) {
	return Schema.Unknown.pipe(
		Schema.decodeTo(schema, {
			decode: SchemaGetter.transformEffect((input, parseOptions) =>
				Effect.fromOption(coerceNumber(input)).pipe(
					Effect.mapError(
						() =>
							new SchemaIssue.InvalidValue(
								{ expected: "a numeric input" },
								input,
								parseOptions,
							),
					),
				),
			),
			encode: SchemaGetter.passthrough(),
		}),
	);
}

export function minWireImpl<S extends Schema.Top>(
	schema: S,
	bound: number,
	options?: CheckOptionsShape,
): S["Rebuild"] {
	return schema.check(
		Schema.makeFilter<S["Type"]>(
			(value) =>
				(typeof value === "number"
					? value >= bound
					: typeof value === "string"
						? Array.from(value).length >= bound
						: Array.isArray(value)
							? value.length >= bound
							: false) ||
				checkMessage(options, "Value must be at least " + bound),
			{
				toJsonSchema: ({ type }) =>
					type === "string"
						? { minLength: bound }
						: type === "array"
							? { minItems: bound }
							: { minimum: bound },
			},
		),
	);
}

export function maxWireImpl<S extends Schema.Top>(
	schema: S,
	bound: number,
	options?: CheckOptionsShape,
): S["Rebuild"] {
	return schema.check(
		Schema.makeFilter<S["Type"]>(
			(value) =>
				(typeof value === "number"
					? value <= bound
					: typeof value === "string"
						? Array.from(value).length <= bound
						: Array.isArray(value)
							? value.length <= bound
							: false) ||
				checkMessage(options, "Value must be at most " + bound),
			{
				toJsonSchema: ({ type }) =>
					type === "string"
						? { maxLength: bound }
						: type === "array"
							? { maxItems: bound }
							: { maximum: bound },
			},
		),
	);
}

export function lengthWireImpl<S extends Schema.Top>(
	schema: S,
	length: number,
	options?: CheckOptionsShape,
): S["Rebuild"] {
	return schema.check(
		Schema.makeFilter<S["Type"]>(
			(value) =>
				(typeof value === "string"
					? Array.from(value).length === length
					: Array.isArray(value) && value.length === length) ||
				checkMessage(
					options,
					"Value must contain exactly " + length + " items",
				),
			{
				toJsonSchema: ({ type }) =>
					type === "array"
						? { minItems: length, maxItems: length }
						: { minLength: length, maxLength: length },
			},
		),
	);
}

export function trimWireImpl<S extends Schema.Top & { Type: string }>(
	schema: S,
) {
	return Schema.decodeTo<Schema.String, S>(
		Schema.String.annotate({
			"x-dynamoi-normalized": wireProjection(schema),
			"x-dynamoi-transforming": wireProjection(schema).transforming,
		}),
		{
			decode: SchemaGetter.transform((value: S["Type"]) => value.trim()),
			encode: SchemaGetter.passthrough(),
		},
	)(schema);
}

export function lowercaseWireImpl<S extends Schema.Top & { Type: string }>(
	schema: S,
) {
	return Schema.decodeTo<Schema.String, S>(
		Schema.String.annotate({ "x-dynamoi-normalized": wireProjection(schema) }),
		{
			decode: SchemaGetter.transform((value: S["Type"]) => value.toLowerCase()),
			encode: SchemaGetter.passthrough(),
		},
	)(schema);
}

export function refineWireImpl<S extends Schema.Top>(
	schema: S,
	predicate: (value: NoInfer<S["Type"]>) => unknown,
	options?: CheckOptionsShape,
): S["Rebuild"] {
	return schema.check(
		Schema.makeFilter<S["Type"]>(
			(value) => {
				if (predicate(value)) return true;
				const message = checkMessage(options, "Invalid input");
				return typeof options === "object" && options.path
					? { path: options.path, issue: message }
					: message;
			},
			{ toJsonSchema: () => ({}) },
		),
	);
}

export function superRefineWireImpl<S extends Schema.Top>(
	schema: S,
	refinement: (
		value: NoInfer<S["Type"]>,
		context: RefinementContextShape,
	) => void,
): S["Rebuild"] {
	return schema.check(
		Schema.makeFilter<S["Type"]>(
			(value) => {
				const issues: Schema.FilterIssue[] = [];
				refinement(value, {
					addIssue: (issue) => {
						issues.push({
							path: issue.path ?? [],
							issue: issue.message ?? "Invalid input",
						});
					},
				});
				return issues.length ? issues : true;
			},
			{ toJsonSchema: () => ({}) },
		),
	);
}

export function transformWireImpl<S extends Schema.Top, T>(
	schema: S,
	transform: (value: S["Type"]) => T,
) {
	return Schema.decodeTo<Schema.declare<T>, S>(
		Schema.declare<T>((_value): _value is T => true, {
			toCodecJson: () => undefined,
		}).annotate({
			"x-dynamoi-transform-input": wireProjection(schema).input,
			"x-dynamoi-transforming": true,
		}),
		{
			decode: SchemaGetter.transform(transform),
			encode: SchemaGetter.forbiddenEncoding,
		},
	)(schema);
}

export function pipeWireImpl<From extends Schema.Top, To extends Schema.Top>(
	from: From,
	to: To,
) {
	return Schema.decodeTo(
		Schema.annotate<To>({
			"x-dynamoi-transform-input": wireProjection(from).input,
			"x-dynamoi-transforming":
				wireProjection(from).transforming || wireProjection(to).transforming,
		})(to),
	)(from);
}

export function formatWireImpl<From extends Schema.Top, To extends Schema.Top>(
	from: From,
	to: To,
) {
	return Schema.decodeTo(
		Schema.annotate<To>({
			"x-dynamoi-format-base": wireProjection(from),
			"x-dynamoi-transforming":
				wireProjection(from).transforming || wireProjection(to).transforming,
		})(to),
	)(from);
}

function isRecordObject(value: unknown): value is Record<PropertyKey, unknown> {
	return typeof value === "object" && value !== null;
}

export function recordWireImpl<
	Key extends Schema.Record.Key & Schema.Codec<PropertyKey, unknown>,
	Value extends Schema.Constraint,
>(key: Key, value: Value) {
	const record = Schema.Record(key, value).annotate({
		"x-dynamoi-record-key": wireProjection(key).output,
	});
	const fields =
		record.ast._tag === "Objects" && record.ast.indexSignatures.length === 0
			? record.ast.propertySignatures.map((property) => property.name)
			: undefined;
	const inputKeys = (input: Record<PropertyKey, unknown>): PropertyKey[] => {
		if (fields) {
			// Finite records own every declared field and reject inherited enumerable extras.
			const names: string[] = [];
			for (const name in input) names.push(name);
			return names;
		}
		return Reflect.ownKeys(input).filter(
			(name) =>
				name !== "__proto__" &&
				Object.prototype.propertyIsEnumerable.call(input, name),
		);
	};
	const checked = Schema.Unknown.check(
		Schema.makeFilter((input) => {
			if (!isWireRecord(input)) return "Expected a record";
			const invalid = inputKeys(input).filter(
				(name) => !safeParseWireImpl(key, name).success,
			);
			return (
				invalid.length === 0 ||
				invalid.map((name) => ({ path: [name], issue: "Invalid record key" }))
			);
		}),
	).pipe(
		Schema.decodeTo<
			Schema.Constraint & { readonly ast: typeof record.ast },
			typeof Schema.Unknown
		>(record, {
			decode: SchemaGetter.transform((input) => {
				if (!isRecordObject(input)) return input;
				// Explicit undefined for absent finite keys preserves value-schema defaults and required output keys.
				return Object.fromEntries(
					(fields ?? inputKeys(input)).map((name) => [name, input[name]]),
				);
			}),
			encode: SchemaGetter.passthrough(),
		}),
	);
	return Schema.make<typeof record>(checked.ast, record);
}
