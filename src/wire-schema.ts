// @generated from shared public contracts. Do not edit.
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import type * as SchemaAST from "effect/SchemaAST";
import * as SchemaGetter from "effect/SchemaGetter";
import * as Struct from "effect/Struct";
import {
	coercedWireNumberImpl,
	formatWireImpl,
	lengthWireImpl,
	lowercaseWireImpl,
	maxWireImpl,
	minWireImpl,
	pipeWireImpl,
	recordWireImpl,
	refineWireImpl,
	superRefineWireImpl,
	transformWireImpl,
	trimWireImpl,
} from "./wire-schema/combinators.js";
import {
	fromLegacyWireImpl,
	safeParseWireImpl,
	strictWireImpl,
	withOptionalJsonEncoding,
} from "./wire-schema/helpers.js";
import { compileWireJsonSchema } from "./wire-schema/json-schema.js";
import {
	WireValidationError as PureWireValidationError,
	wireIsoDateTimePattern,
} from "./wire-validation.js";

/** @public Published by the standalone SDK. */
export { Schema } from "effect";

/** External schemas remain at their owning package until that package migrates. */
export type WireIssue = ConstructorParameters<
	typeof PureWireValidationError
>[0][number];
export type WireParseResult<T> =
	| { success: true; data: T }
	| { success: false; error: { issues: readonly WireIssue[] } };
export type WireSchema<T = unknown> =
	{ safeParse(value: unknown): WireParseResult<T> } | Schema.Codec<T, unknown>;
export type WireOutput<S> = S extends Schema.Constraint
	? S["Type"]
	: S extends { readonly _output: infer T }
		? T
		: S extends { safeParse(value: unknown): WireParseResult<infer T> }
			? T
			: never;
/** @public Published by the standalone SDK. */
export type WireInput<S> = S extends Schema.Constraint
	? S["Encoded"]
	: S extends { readonly _input: infer T }
		? T
		: never;

export type WireRefinementContext = {
	addIssue(issue: {
		readonly message?: string | undefined;
		readonly path?: readonly PropertyKey[] | undefined;
		readonly [key: string]: unknown;
	}): void;
};

type CheckOptions =
	| string
	| {
			readonly message?: string | undefined;
			readonly error?: string | undefined;
			readonly path?: readonly PropertyKey[] | undefined;
	  };

export function safeParseWire<S extends WireSchema>(
	schema: S,
	input: unknown,
): WireParseResult<WireOutput<S>>;
export function safeParseWire<T>(
	schema: WireSchema<T>,
	input: unknown,
): WireParseResult<T>;
export function safeParseWire<T>(
	schema: WireSchema<T>,
	input: unknown,
): WireParseResult<T> {
	return safeParseWireImpl(schema, input);
}

/** Native JSON omission with the existing plain Schema.optional type-side spelling. @public Published by the standalone SDK. */
export function jsonOptionalWire<S extends Schema.Constraint>(
	schema: S,
): Schema.optional<S> {
	return withOptionalJsonEncoding(schema, Schema.optional(schema));
}

/** Validate only this object's keys before parsing; nested strip/strict owners stay independent. */
export function strictWire<S extends Schema.Top>(schema: S) {
	return strictWireImpl(schema);
}

/** Preserve explicit undefined in JS without advertising JSON null. */
export function optionalWire<S extends Schema.Constraint>(
	schema: S,
): Schema.optional<S> {
	const optional = Schema.optional(
		Schema.make<S>(
			Schema.make<Schema.Top>(schema.ast).annotate({ "x-dynamoi-group": true })
				.ast,
			schema,
		),
	).annotate({ "x-dynamoi-undefined": true });
	const annotations = Schema.resolveAnnotations(schema);
	if (annotations && Object.hasOwn(annotations, "default")) {
		const defaulted = Schema.withDecodingDefaultType<Schema.optional<S>>(
			Effect.succeed(annotations.default),
		)(optional);
		return withOptionalJsonEncoding(
			schema,
			Schema.make<Schema.optional<S>>(defaulted.ast, optional),
		);
	}
	return withOptionalJsonEncoding(schema, optional);
}

export function defaultWire<S extends Schema.Top>(schema: S, value: S["Type"]) {
	const annotated = Schema.annotate<S>({ default: value })(schema);
	const original = Schema.withDecodingDefaultType<S["Rebuild"]>(
		Effect.succeed(value),
	)(annotated);
	return withOptionalJsonEncoding(annotated, original);
}

/** Wire metadata describes the checked numeric domain after coercion. */
export function coercedWireNumber<
	S extends Schema.Constraint & { Type: number },
>(schema: S) {
	return coercedWireNumberImpl(schema);
}

export function minWire<S extends Schema.Top>(
	schema: S,
	bound: number,
	options?: CheckOptions,
): S["Rebuild"] {
	return minWireImpl(schema, bound, options);
}

export function maxWire<S extends Schema.Top>(
	schema: S,
	bound: number,
	options?: CheckOptions,
): S["Rebuild"] {
	return maxWireImpl(schema, bound, options);
}

export function lengthWire<S extends Schema.Top>(
	schema: S,
	length: number,
	options?: CheckOptions,
): S["Rebuild"] {
	return lengthWireImpl(schema, length, options);
}

/** Same-value transformations retain the original public constraints. */
export function trimWire<S extends Schema.Top & { Type: string }>(schema: S) {
	return trimWireImpl(schema);
}

export function lowercaseWire<S extends Schema.Top & { Type: string }>(
	schema: S,
) {
	return lowercaseWireImpl(schema);
}

export function trimmedWireString(minimum: number, maximum: number) {
	return maxWire(minWire(trimWire(Schema.String), minimum), maximum);
}

export function refineWire<S extends Schema.Top>(
	schema: S,
	predicate: (value: NoInfer<S["Type"]>) => unknown,
	options?: CheckOptions,
): S["Rebuild"] {
	return refineWireImpl(schema, predicate, options);
}

export function superRefineWire<S extends Schema.Top>(
	schema: S,
	refinement: (
		value: NoInfer<S["Type"]>,
		context: WireRefinementContext,
	) => void,
): S["Rebuild"] {
	return superRefineWireImpl(schema, refinement);
}

/** A transform's result is inferred from its function; later pipe schemas validate it. @public Published by the standalone SDK. */
export function transformWire<S extends Schema.Top, T>(
	schema: S,
	transform: (value: S["Type"]) => T,
) {
	return transformWireImpl(schema, transform);
}

/** @public Published by the standalone SDK. */
export function pipeWire<From extends Schema.Top, To extends Schema.Top>(
	from: From,
	to: To,
) {
	return pipeWireImpl(from, to);
}

export function formatWire<From extends Schema.Top, To extends Schema.Top>(
	from: From,
	to: To,
) {
	return formatWireImpl(from, to);
}

/** @public Published by the standalone SDK. */
export function catchWire<S extends Schema.Top>(
	schema: S,
	fallback: S["Type"],
) {
	return Schema.catchDecoding<S>(() => Effect.succeedSome(fallback))(schema);
}

function preserveObjectMode<S extends Schema.Top>(from: Schema.Top, to: S) {
	return from.ast.annotations?.["additionalProperties"] === false
		? strictWire(to)
		: to;
}
export function extendWire<
	F extends Schema.Struct.Fields,
	E extends Schema.Struct.Fields,
>(schema: Schema.Struct<F>, fields: E) {
	return preserveObjectMode(schema, schema.mapFields(Struct.assign(fields)));
}
export function pickWire<F extends Schema.Struct.Fields, K extends keyof F>(
	schema: Schema.Struct<F>,
	mask: { [P in K]: true },
) {
	const keys: K[] = Struct.keys(mask);
	return preserveObjectMode(schema, schema.mapFields(Struct.pick(keys)));
}
export function omitWire<F extends Schema.Struct.Fields, K extends keyof F>(
	schema: Schema.Struct<F>,
	mask: { [P in K]: true },
) {
	const keys: K[] = Struct.keys(mask);
	return preserveObjectMode(schema, schema.mapFields(Struct.omit(keys)));
}
interface OptionalWireLambda extends Struct.Lambda {
	<S extends Schema.Constraint>(schema: S): Schema.optional<S>;
	readonly "~lambda.out": this["~lambda.in"] extends Schema.Constraint
		? Schema.optional<this["~lambda.in"]>
		: never;
}
const optionalFields = Struct.lambda<OptionalWireLambda>(optionalWire);
export function partialWire<F extends Schema.Struct.Fields>(
	schema: Schema.Struct<F>,
) {
	return preserveObjectMode(
		schema,
		schema.mapFields(Struct.map(optionalFields)),
	);
}
export function passthroughWire<F extends Schema.Struct.Fields>(
	schema: Schema.Struct<F>,
) {
	return Object.assign(
		Schema.StructWithRest(Schema.Struct(schema.fields), [
			Schema.Record(Schema.String, Schema.Unknown),
		]).annotate({ "x-dynamoi-passthrough": true }),
		{ fields: schema.fields },
	);
}
export function unwrapWire<S extends Schema.Constraint>(
	schema: Schema.optional<S>,
): S;
export function unwrapWire<S extends Schema.Constraint>(
	schema: Schema.NullOr<S>,
): S;
export function unwrapWire<S extends Schema.Constraint>(
	schema: Schema.withDecodingDefault<S>,
): S;
export function unwrapWire<S extends Schema.Constraint>(
	schema: Schema.withDecodingDefaultType<S>,
): S;
export function unwrapWire(
	schema:
		| Schema.optional<Schema.Constraint>
		| Schema.NullOr<Schema.Constraint>
		| Schema.withDecodingDefault<Schema.Constraint>
		| Schema.withDecodingDefaultType<Schema.Constraint>,
): Schema.Constraint {
	if ("members" in schema) return schema.members[0];
	if ("to" in schema) return schema.to;
	return Schema.required(schema);
}

/** A boundary for pre-existing external schema owners; no contract is redefined here. @public Published by the standalone SDK. */
export function fromLegacyWire<T, Encoded = unknown>(source: {
	readonly _input?: Encoded;
	safeParse(input: unknown): WireParseResult<T>;
}) {
	return fromLegacyWireImpl(source);
}

export const WireUuid = Schema.String.check(
	Schema.isPattern(
		/^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/u,
		{ message: "Invalid UUID" },
	),
).annotate({ format: "uuid" });
export const WireUuidV4 = Schema.String.check(
	Schema.isPattern(
		/^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-4[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$/u,
		{ message: "Invalid UUID" },
	),
).annotate({ format: "uuid" });
export const WireEmail = Schema.String.check(
	Schema.isPattern(
		new RegExp(
			String.raw`^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$`,
			"u",
		),
		{ message: "Invalid email address" },
	),
).annotate({ format: "email" });
export const WireUrl = Schema.String.check(
	Schema.makeFilter<string>(
		(value) => URL.canParse(value.trim()) || "Invalid URL",
		{ toJsonSchema: () => ({ format: "uri" }) },
	),
).pipe(
	Schema.decodeTo(Schema.String.annotate({ format: "uri" }), {
		decode: SchemaGetter.transform((value) =>
			value.trim().replace(/[\t\n\r]/g, ""),
		),
		encode: SchemaGetter.passthrough(),
	}),
);
const dateSource = String.raw`(?:(?:\d\d[2468][048]|\d\d[13579][26]|\d\d0[48]|[02468][048]00|[13579][26]00)-02-29|\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\d|30)|(?:02)-(?:0[1-9]|1\d|2[0-8])))`;
export const WireIsoDate = Schema.String.check(
	Schema.isPattern(new RegExp("^" + dateSource + "$", "u"), {
		message: "Invalid ISO date",
	}),
).annotate({ format: "date" });
export function WireIsoDateTime(
	options: {
		precision?: number | null;
		offset?: boolean;
		local?: boolean;
	} = {},
) {
	const pattern = wireIsoDateTimePattern(options);
	return Schema.String.check(
		Schema.isPattern(pattern, { message: "Invalid ISO datetime" }),
	).annotate({ format: "date-time" });
}

/** Keep JSON null as its own authored union branch instead of flattening nested unions. */
export function nullableWire<S extends Schema.Constraint>(schema: S) {
	return Schema.NullOr(
		Schema.make<S>(
			Schema.make<Schema.Top>(schema.ast).annotate({ "x-dynamoi-group": true })
				.ast,
			schema,
		),
	).annotate({ "x-dynamoi-group": true });
}
export function enumWire<
	const Members extends readonly SchemaAST.LiteralValue[],
>(members: Members) {
	return Schema.Literals(members).annotate({ "x-dynamoi-enum": true });
}
export function recordWire<
	Key extends Schema.Record.Key & Schema.Codec<PropertyKey, unknown>,
	Value extends Schema.Constraint,
>(key: Key, value: Value) {
	return recordWireImpl(key, value);
}
const emptyObject = Schema.Struct({}).annotate({
	"x-dynamoi-empty-object": true,
	additionalProperties: true,
});
const emptyObjectDecoder = Schema.Unknown.check(
	Schema.makeFilter(
		(input) =>
			(typeof input === "object" && input !== null && !Array.isArray(input)) ||
			"Expected an object",
	),
).pipe(
	Schema.decodeTo(emptyObject, {
		decode: SchemaGetter.transform(() => ({})),
		encode: SchemaGetter.passthrough(),
	}),
);
/** @public Published npm API of `@dynamoi/mcp/wire-schema`; external consumers may import it. */
export const WireVoid = Schema.declare<void>(
	(input): input is void => input === undefined,
	{ toCodecJson: () => undefined },
);
export const WireEmptyObject = Schema.make<typeof emptyObject>(
	emptyObjectDecoder.ast,
	emptyObject,
);

export type WireJsonValue = Schema.MutableJson;
/** @public Published by the standalone SDK. */
export const WireJson: Schema.Codec<WireJsonValue> = Schema.suspend(() =>
	Schema.Union([
		Schema.String,
		Schema.Finite,
		Schema.Boolean,
		Schema.Null,
		Schema.mutable(Schema.Array(WireJson)),
		recordWire(Schema.String, WireJson),
	]),
);

export function wireJsonSchema(
	schema: unknown,
	options: {
		io?: "input" | "output";
		unrepresentable?: "any" | "throw";
		target?: "draft-2020-12";
	} = {},
): Record<string, unknown> {
	return compileWireJsonSchema(schema, options);
}

function isStandard(
	schema: Schema.Codec<unknown, unknown>,
): schema is ReturnType<
	typeof Schema.toStandardSchemaV1<Schema.Codec<unknown, unknown>>
> {
	return "~standard" in schema;
}

/** @public Shared with the standalone SDK projection. */
export function mcpWireSchema(schema: WireSchema) {
	if (!Schema.isSchema(schema))
		return Schema.toStandardJSONSchemaV1(
			Schema.toStandardSchemaV1(fromLegacyWire(schema)),
		);
	const standard = isStandard(schema)
		? schema
		: Schema.toStandardSchemaV1(schema);
	return Schema.toStandardJSONSchemaV1(standard);
}

/** @public Published by the standalone SDK. */
export const WireValidationError = PureWireValidationError;

export function parseWire<S extends WireSchema>(
	schema: S,
	value: unknown,
): WireOutput<S>;
export function parseWire<T>(schema: WireSchema<T>, value: unknown): T;
export function parseWire<T>(schema: WireSchema<T>, value: unknown): T {
	const result = safeParseWire(schema, value);
	if (!result.success) throw new WireValidationError(result.error.issues);
	return result.data;
}

/**
 * Validate an already-decoded value against the output `Type` side of a wire
 * schema without re-running encoded-input transforms (e.g. query string -> number).
 @public Published by the standalone SDK. */
export function parseDecodedWire<S extends WireSchema>(
	schema: S,
	value: unknown,
): WireOutput<S>;
export function parseDecodedWire<T>(schema: WireSchema<T>, value: unknown): T;
export function parseDecodedWire<T>(schema: WireSchema<T>, value: unknown): T {
	if ("safeParse" in schema) return parseWire(schema, value);
	return parseWire(Schema.toType(schema), value);
}
