import { WireValidationError as PureWireValidationError } from "./wire-validation.js";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import * as SchemaAST from "effect/SchemaAST";
import * as SchemaGetter from "effect/SchemaGetter";
import * as SchemaIssue from "effect/SchemaIssue";
import * as SchemaParser from "effect/SchemaParser";
import * as Struct from "effect/Struct";

export { Schema };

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
export type WireInput<S> = S extends Schema.Constraint
	? S["Encoded"]
	: S extends { readonly _input: infer T }
		? T
		: never;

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
	if ("safeParse" in schema) return schema.safeParse(input);
	const standard = Schema.toStandardSchemaV1(schema, {
		parseOptions: { errors: "all" },
	});
	const result = standard["~standard"].validate(input);
	if (result instanceof Promise)
		throw new Error("Wire schemas must decode synchronously without services");
	return result.issues
		? { success: false, error: { issues: result.issues } }
		: { success: true, data: result.value };
}

/** Keep the original JS codec and facade; the native JSON link omits undefined keys. */
function withOptionalJsonEncoding<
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

/** Native JSON omission with the existing plain Schema.optional type-side spelling. */
export function jsonOptionalWire<S extends Schema.Constraint>(
	schema: S,
): Schema.optional<S> {
	return withOptionalJsonEncoding(schema, Schema.optional(schema));
}

/** Validate only this object's keys before parsing; nested strip/strict owners stay independent. */
export function strictWire<S extends Schema.Top>(schema: S) {
	const ast = schema.ast;
	if (ast._tag !== "Objects")
		throw new Error("Strict wire schemas require an object");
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
								throw new Error(
									"Strict wire representation is missing its object schema",
								);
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

/** A value Number() throws on (a symbol) is not a numeric input. */
const coerceNumber = Option.liftThrowable((input: unknown) => Number(input));

/** Wire metadata describes the checked numeric domain after coercion. */
export function coercedWireNumber<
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

type CheckOptions =
	| string
	| {
			readonly message?: string | undefined;
			readonly error?: string | undefined;
			readonly path?: readonly PropertyKey[] | undefined;
	  };
function checkMessage(
	options: CheckOptions | undefined,
	fallback: string,
): string {
	return typeof options === "string"
		? options
		: (options?.message ?? options?.error ?? fallback);
}

export function minWire<S extends Schema.Top>(
	schema: S,
	bound: number,
	options?: CheckOptions,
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

export function maxWire<S extends Schema.Top>(
	schema: S,
	bound: number,
	options?: CheckOptions,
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

export function lengthWire<S extends Schema.Top>(
	schema: S,
	length: number,
	options?: CheckOptions,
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

/** Same-value transformations retain the original public constraints. */
export function trimWire<S extends Schema.Top & { Type: string }>(schema: S) {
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

export function lowercaseWire<S extends Schema.Top & { Type: string }>(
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

export function trimmedWireString(minimum: number, maximum: number) {
	return maxWire(minWire(trimWire(Schema.String), minimum), maximum);
}

export function refineWire<S extends Schema.Top>(
	schema: S,
	predicate: (value: NoInfer<S["Type"]>) => unknown,
	options?: CheckOptions,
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

export type WireRefinementContext = {
	addIssue(issue: {
		readonly message?: string | undefined;
		readonly path?: readonly PropertyKey[] | undefined;
		readonly [key: string]: unknown;
	}): void;
};
export function superRefineWire<S extends Schema.Top>(
	schema: S,
	refinement: (
		value: NoInfer<S["Type"]>,
		context: WireRefinementContext,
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

/** A transform's result is inferred from its function; later pipe schemas validate it. */
export function transformWire<S extends Schema.Top, T>(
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

export function pipeWire<From extends Schema.Top, To extends Schema.Top>(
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

export function formatWire<From extends Schema.Top, To extends Schema.Top>(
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

export function catchWire<S extends Schema.Top>(
	schema: S,
	fallback: S["Type"],
) {
	return Schema.catchDecoding<S>(() => Effect.succeed(Option.some(fallback)))(
		schema,
	);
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
	return preserveObjectMode(
		schema,
		schema.mapFields(Struct.pick(Object.keys(mask) as K[])),
	);
}
export function omitWire<F extends Schema.Struct.Fields, K extends keyof F>(
	schema: Schema.Struct<F>,
	mask: { [P in K]: true },
) {
	return preserveObjectMode(
		schema,
		schema.mapFields(Struct.omit(Object.keys(mask) as K[])),
	);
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
export function unwrapWire(schema: Schema.Top): Schema.Top {
	if ("members" in schema)
		return (schema as Schema.NullOr<Schema.Top>).members[0];
	if ("to" in schema)
		return (schema as Schema.withDecodingDefault<Schema.Top>).to;
	return Schema.required(schema as Schema.optional<Schema.Top>);
}

/** A boundary for pre-existing external schema owners; no contract is redefined here. */
export function fromLegacyWire<T, Encoded = unknown>(source: {
	readonly _input?: Encoded;
	safeParse(input: unknown): WireParseResult<T>;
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
	const hhmm = String.raw`(?:[01]\d|2[0-3]):[0-5]\d`;
	const time = (seconds: boolean) =>
		typeof options.precision === "number"
			? options.precision === -1
				? hhmm
				: options.precision === 0
					? hhmm + ":[0-5]\\d"
					: hhmm + ":[0-5]\\d\\.\\d{" + options.precision + "}"
			: seconds
				? hhmm + ":[0-5]\\d(?:\\.\\d+)?"
				: hhmm + "(?::[0-5]\\d(?:\\.\\d+)?)?";
	const zones = options.offset ? "Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)" : "Z";
	const qualified = time(true) + "(?:" + zones + ")";
	const pattern = new RegExp(
		"^" +
			dateSource +
			"T(?:" +
			qualified +
			(options.local ? "|" + time(false) : "") +
			")$",
		"u",
	);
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
				(name) => !safeParseWire(key, name).success,
			);
			return (
				invalid.length === 0 ||
				invalid.map((name) => ({ path: [name], issue: "Invalid record key" }))
			);
		}),
	).pipe(
		Schema.decodeTo(record, {
			decode: SchemaGetter.transform((input) => {
				const source = input as Record<PropertyKey, unknown>;
				// Explicit undefined for absent finite keys preserves value-schema defaults and required output keys.
				return Object.fromEntries(
					(fields ?? inputKeys(source)).map((name) => [name, source[name]]),
				) as (typeof record)["Encoded"];
			}),
			encode: SchemaGetter.passthrough(),
		}),
	);
	return Schema.make<typeof record>(checked.ast, record);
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
export const WireVoid = Schema.declare<void>(
	(input): input is void => input === undefined,
	{ toCodecJson: () => undefined },
);
export const WireEmptyObject = Schema.make<typeof emptyObject>(
	emptyObjectDecoder.ast,
	emptyObject,
);

function isWireRecord(input: unknown): input is Record<PropertyKey, unknown> {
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

export type WireJsonValue = Schema.MutableJson;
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

type Json = Record<string, unknown>;
function mergeWireConstraints(left: Json, right: Json): Json {
	const result = { ...left };
	for (const [key, value] of Object.entries(right)) {
		const previous = result[key];
		if (typeof previous === "number" && typeof value === "number") {
			if (
				["minimum", "exclusiveMinimum", "minLength", "minItems"].includes(key)
			) {
				result[key] = Math.max(previous, value);
				continue;
			}
			if (
				["maximum", "exclusiveMaximum", "maxLength", "maxItems"].includes(key)
			) {
				result[key] = Math.min(previous, value);
				continue;
			}
		}
		result[key] = value;
	}
	return result;
}

function wireInputProjection(node: Json): Json | undefined {
	if (node["x-dynamoi-transform-input"])
		return node["x-dynamoi-transform-input"] as Json;
	if (Array.isArray(node["allOf"])) {
		for (const member of [...node["allOf"]].reverse()) {
			if (member && typeof member === "object") {
				const projection = wireInputProjection(member);
				if (projection) return projection;
			}
		}
	}
	return undefined;
}

function wireDefault(node: Json): { value: unknown } | undefined {
	if (Object.hasOwn(node, "default")) return { value: node["default"] };
	if (Array.isArray(node["allOf"])) {
		for (const member of [...node["allOf"]].reverse()) {
			if (member && typeof member === "object") {
				const found = wireDefault(member);
				if (found) return found;
			}
		}
	}
	return undefined;
}

function wireTransforming(value: unknown): boolean {
	if (!value || typeof value !== "object") return false;
	const node = value as Json;
	if (node["x-dynamoi-transforming"] === true) return true;
	for (const key of [
		"properties",
		"patternProperties",
		"$defs",
		"definitions",
		"dependentSchemas",
	]) {
		const children = node[key];
		if (
			children &&
			typeof children === "object" &&
			!Array.isArray(children) &&
			Object.values(children).some(wireTransforming)
		)
			return true;
	}
	for (const key of ["allOf", "anyOf", "oneOf", "prefixItems"])
		if (Array.isArray(node[key]) && node[key].some(wireTransforming))
			return true;
	for (const key of [
		"items",
		"additionalProperties",
		"unevaluatedProperties",
		"unevaluatedItems",
		"contains",
		"not",
		"if",
		"then",
		"else",
		"propertyNames",
	])
		if (Object.hasOwn(node, key) && wireTransforming(node[key])) return true;
	return false;
}

/** Legacy wire spelling only; Effect owns schema derivation and validation. */
function wireSpelling(value: unknown, io: "input" | "output"): unknown {
	if (!value || typeof value !== "object") return value;
	let raw = { ...(value as Json) };
	const transforming = wireTransforming(raw);
	const defaultValue = wireDefault(raw);
	const inputProjection = io === "input" ? wireInputProjection(raw) : undefined;
	if (inputProjection)
		return wireSpelling(
			{
				...inputProjection,
				...(raw["description"] ? { description: raw["description"] } : {}),
				...(defaultValue && !transforming
					? { default: defaultValue.value }
					: {}),
			},
			io,
		);
	if (io === "input" && transforming) {
		delete raw["default"];
		delete raw["examples"];
	}
	delete raw["x-dynamoi-transforming"];
	if (raw["x-dynamoi-undefined"] === true) {
		delete raw["x-dynamoi-undefined"];
		const alternatives = raw["anyOf"];
		if (
			!Array.isArray(alternatives) ||
			JSON.stringify(alternatives.at(-1)) !== '{"type":"null"}'
		)
			throw new Error(
				"Effect optional JSON representation changed; re-prove wire parity",
			);
		const kept = alternatives.slice(0, -1);
		delete raw["anyOf"];
		const spelled = wireSpelling(
			kept.length === 1
				? mergeWireConstraints(kept[0], raw)
				: { ...raw, anyOf: kept },
			io,
		);
		return Object.hasOwn(raw, "description")
			? { description: raw["description"], ...(spelled as Json) }
			: spelled;
	}
	delete raw["x-dynamoi-group"];
	// An external owner has already emitted its wire representation. Its nested
	// conjunctions and metadata order must not be normalized a second time.
	const external = raw["x-dynamoi-external-schema"];
	if (external) {
		delete raw["x-dynamoi-external-schema"];
		const projection = (external as Record<string, unknown>)[io] as Json;
		const combined = mergeWireConstraints(projection, raw);
		return Object.hasOwn(raw, "default")
			? { default: raw["default"], ...combined }
			: combined;
	}

	const isEnum = raw["x-dynamoi-enum"] === true;
	delete raw["x-dynamoi-enum"];
	const recordKey = raw["x-dynamoi-record-key"];
	delete raw["x-dynamoi-record-key"];
	const oneOf = raw["x-dynamoi-oneOf"] === true;
	delete raw["x-dynamoi-oneOf"];
	for (const key of [
		"x-dynamoi-normalized",
		"x-dynamoi-format-base",
		"x-dynamoi-transform-input",
		"x-dynamoi-external-schema",
	]) {
		const owner = raw[key];
		if (!owner) continue;
		delete raw[key];
		if (key === "x-dynamoi-transform-input" && io !== "input") continue;
		const projection = (
			key === "x-dynamoi-transform-input"
				? owner
				: (owner as Record<string, unknown>)[io]
		) as Json;
		raw =
			key === "x-dynamoi-transform-input"
				? {
						...projection,
						...(raw["description"] ? { description: raw["description"] } : {}),
					}
				: mergeWireConstraints(projection, raw);
	}
	const passthrough = raw["x-dynamoi-passthrough"] === true;
	delete raw["x-dynamoi-passthrough"];
	if (passthrough) {
		delete raw["allOf"];
		raw["additionalProperties"] = {};
	}
	if (raw["x-dynamoi-empty-object"]) {
		delete raw["x-dynamoi-empty-object"];
		delete raw["not"];
		raw["type"] = "object";
		raw["properties"] = {};
	}
	let node: Json = { ...raw };
	for (const key of [
		"properties",
		"patternProperties",
		"$defs",
		"definitions",
		"dependentSchemas",
	]) {
		const children = raw[key];
		if (children && typeof children === "object" && !Array.isArray(children))
			node[key] = Object.fromEntries(
				Object.entries(children).map(([name, child]) => [
					name,
					wireSpelling(child, io),
				]),
			);
	}
	for (const key of ["allOf", "anyOf", "oneOf", "prefixItems"]) {
		const children = raw[key];
		if (Array.isArray(children))
			node[key] = children.map((child) => wireSpelling(child, io));
	}
	for (const key of [
		"items",
		"additionalProperties",
		"unevaluatedProperties",
		"unevaluatedItems",
		"contains",
		"not",
		"if",
		"then",
		"else",
		"propertyNames",
	])
		if (Object.hasOwn(raw, key)) node[key] = wireSpelling(raw[key], io);
	const conjunction = node["allOf"];
	if (Array.isArray(conjunction)) {
		const rest = [];
		for (const child of conjunction) {
			const current = node;
			if (
				child &&
				typeof child === "object" &&
				Object.keys(child).every(
					(key) => Object.hasOwn(current, key) && child[key] === current[key],
				)
			)
				continue;

			if (
				child &&
				typeof child === "object" &&
				Object.keys(child).every(
					(key) =>
						!Object.hasOwn(current, key) ||
						[
							"type",
							"format",
							"pattern",
							"description",
							"default",
							"minimum",
							"maximum",
							"exclusiveMinimum",
							"exclusiveMaximum",
							"minLength",
							"maxLength",
							"minItems",
							"maxItems",
						].includes(key),
				)
			) {
				node = mergeWireConstraints(node, child);
			} else rest.push(child);
		}
		if (rest.length) node["allOf"] = rest;
		else delete node["allOf"];
	}
	if (isEnum && Array.isArray(node["anyOf"])) {
		const values = node["anyOf"].map(
			(member) => member.const ?? member.enum?.[0],
		);
		node["enum"] = values;
		node["type"] = typeof values[0];
		delete node["anyOf"];
	}
	if (!isEnum && Array.isArray(node["enum"]) && node["enum"].length === 1) {
		node["const"] = node["enum"][0];
		delete node["enum"];
	}
	if (oneOf && node["anyOf"]) {
		node["oneOf"] = node["anyOf"];
		delete node["anyOf"];
	}
	if (recordKey) {
		node["propertyNames"] = recordKey;
		const indexValues = Object.values(
			(node["patternProperties"] ?? node["properties"] ?? {}) as Json,
		);
		if (indexValues.length) node["additionalProperties"] = indexValues[0];
		else if (
			node["additionalProperties"] === undefined ||
			node["additionalProperties"] === true
		)
			node["additionalProperties"] = {};
		delete node["patternProperties"];
		delete node["properties"];
	}
	if (
		Array.isArray(node["prefixItems"]) &&
		node["maxItems"] === node["prefixItems"].length
	)
		node["items"] = false;
	const alternatives = node["anyOf"];
	if (
		Array.isArray(alternatives) &&
		alternatives.length > 1 &&
		alternatives.every(
			(item) =>
				item &&
				typeof item === "object" &&
				Object.keys(item).length === 1 &&
				typeof item.type === "string",
		)
	) {
		node["type"] = alternatives.map((item) => item.type);
		delete node["anyOf"];
	}
	if (node["type"] === "object") {
		if (!recordKey) node["properties"] ??= {};
		if (io === "input") {
			if (node["additionalProperties"] === true && !passthrough && !recordKey)
				delete node["additionalProperties"];
		} else if (
			node["additionalProperties"] === true &&
			!passthrough &&
			!recordKey
		)
			node["additionalProperties"] = false;
		if (Array.isArray(node["required"]) && node["properties"]) {
			const properties = node["properties"] as Record<string, Json>;
			const required = Object.keys(properties).filter(
				(key) =>
					(node["required"] as unknown[]).includes(key) &&
					(io !== "input" ||
						(!Object.hasOwn(properties[key] ?? {}, "default") &&
							!wireDefault(
								(raw["properties"] as Record<string, Json> | undefined)?.[
									key
								] ?? {},
							))),
			);
			if (required.length) node["required"] = required;
			else delete node["required"];
		}
	}
	if (
		typeof node["minimum"] === "number" &&
		typeof node["exclusiveMinimum"] === "number" &&
		node["exclusiveMinimum"] >= node["minimum"]
	)
		delete node["minimum"];
	if (
		typeof node["maximum"] === "number" &&
		typeof node["exclusiveMaximum"] === "number" &&
		node["exclusiveMaximum"] <= node["maximum"]
	)
		delete node["maximum"];

	// Object output normalization can make a previously separate strict annotation
	// identical to its parent. Keep only conjunction members that still add a rule.
	if (Array.isArray(node["allOf"])) {
		const remaining = node["allOf"].filter(
			(child) =>
				!child ||
				typeof child !== "object" ||
				!Object.keys(child).every(
					(key) => Object.hasOwn(node, key) && child[key] === node[key],
				),
		);
		if (remaining.length) node["allOf"] = remaining;
		else delete node["allOf"];
	}
	const ordered: Json = {};
	for (const key of [
		"default",
		...(node["type"] === "array" && !node["prefixItems"]
			? ["minItems", "maxItems"]
			: []),
		"type",
		"minLength",
		"maxLength",
		"format",
		"contentEncoding",
		"pattern",
		"minimum",
		"exclusiveMinimum",
		"maximum",
		"exclusiveMaximum",
		"multipleOf",
		"const",
		"enum",
		...(recordKey
			? ["propertyNames", "additionalProperties", "required"]
			: ["properties", "required"]),
		...(node["prefixItems"]
			? ["prefixItems", "items", "minItems", "maxItems"]
			: []),
	])
		if (Object.hasOwn(node, key)) ordered[key] = node[key];
	for (const [key, child] of Object.entries(node))
		if (!Object.hasOwn(ordered, key) && key !== "additionalProperties")
			ordered[key] = child;
	if (Object.hasOwn(node, "additionalProperties"))
		ordered["additionalProperties"] = node["additionalProperties"];
	return ordered;
}

function renameWireReferences(
	value: unknown,
	names: ReadonlyMap<string, string>,
): unknown {
	if (!value || typeof value !== "object") return value;
	const node = { ...(value as Json) };
	if (typeof node["$ref"] === "string" && node["$ref"].startsWith("#/$defs/")) {
		const name = node["$ref"].slice("#/$defs/".length);
		node["$ref"] = "#/$defs/" + (names.get(name) ?? name);
	}
	for (const key of [
		"properties",
		"patternProperties",
		"$defs",
		"definitions",
		"dependentSchemas",
	]) {
		const children = node[key];
		if (children && typeof children === "object" && !Array.isArray(children))
			node[key] = Object.fromEntries(
				Object.entries(children).map(([name, child]) => [
					key === "$defs" ? (names.get(name) ?? name) : name,
					renameWireReferences(child, names),
				]),
			);
	}
	for (const key of ["allOf", "anyOf", "oneOf", "prefixItems"])
		if (Array.isArray(node[key]))
			node[key] = node[key].map((child) => renameWireReferences(child, names));
	for (const key of [
		"items",
		"additionalProperties",
		"unevaluatedProperties",
		"unevaluatedItems",
		"contains",
		"not",
		"if",
		"then",
		"else",
		"propertyNames",
	])
		if (Object.hasOwn(node, key))
			node[key] = renameWireReferences(node[key], names);
	return node;
}

function wireProjection(schema: unknown) {
	const { $schema: _inputDialect, ...input } = wireJsonSchema(schema, {
		io: "input",
		unrepresentable: "any",
	});
	const { $schema: _outputDialect, ...output } = wireJsonSchema(schema, {
		io: "output",
		unrepresentable: "any",
	});
	const document = Schema.isSchema(schema)
		? Schema.toJsonSchemaDocument(Schema.toType(schema), {
				includeAnnotationKey: (key) => key === "x-dynamoi-transforming",
			})
		: undefined;
	const transforming = document
		? wireTransforming(document.schema) ||
			Object.values(document.definitions).some(wireTransforming)
		: false;
	return { input, output, transforming };
}

export function wireJsonSchema(
	schema: unknown,
	options: {
		io?: "input" | "output";
		unrepresentable?: "any" | "throw";
		target?: "draft-2020-12";
	} = {},
): Json {
	if (!Schema.isSchema(schema)) {
		if (
			!schema ||
			typeof schema !== "object" ||
			!("toJSONSchema" in schema) ||
			typeof schema.toJSONSchema !== "function"
		)
			throw new Error("Unknown wire schema owner");
		return schema.toJSONSchema(options) as Json;
	}
	const io = options.io ?? "output";
	// The existing Zod contracts describe the checked value domain, including
	// coercions, while input defaults are optional. No runtime codec is replaced.
	const document = Schema.toJsonSchemaDocument(Schema.toType(schema), {
		includeAnnotationKey: (key) =>
			key === "additionalProperties" || key.startsWith("x-dynamoi-"),
	});
	return renameWireReferences(
		{
			$schema: "https://json-schema.org/draft/2020-12/schema",
			...(wireSpelling(document.schema, io) as Json),
			...(Object.keys(document.definitions).length
				? {
						$defs: Object.fromEntries(
							Object.entries(document.definitions).map(([key, value]) => [
								key,
								wireSpelling(value, io),
							]),
						),
					}
				: {}),
		},
		new Map(
			Object.keys(document.definitions).map((name, index) => [
				name,
				"__schema" + index,
			]),
		),
	) as Json;
}

export function mcpWireSchema(schema: WireSchema) {
	if (!Schema.isSchema(schema))
		return Schema.toStandardJSONSchemaV1(
			Schema.toStandardSchemaV1(fromLegacyWire(schema)),
		);
	const standard =
		"~standard" in schema ? schema : Schema.toStandardSchemaV1(schema);
	return Schema.toStandardJSONSchemaV1(
		standard as ReturnType<
			typeof Schema.toStandardSchemaV1<Schema.Codec<unknown, unknown>>
		>,
	);
}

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
 */
export function parseDecodedWire<S extends WireSchema>(
	schema: S,
	value: unknown,
): WireOutput<S>;
export function parseDecodedWire<T>(schema: WireSchema<T>, value: unknown): T;
export function parseDecodedWire<T>(schema: WireSchema<T>, value: unknown): T {
	if ("safeParse" in schema) return parseWire(schema, value);
	return parseWire(Schema.toType(schema), value);
}
