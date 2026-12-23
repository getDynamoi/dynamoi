// @generated from shared public contracts. Do not edit.
import {
	WireIsoDateTime,
	wireJsonSchema,
	type WireSchema,
} from "../wire-schema.js";
import * as JsonSchema from "effect/JsonSchema";
import * as Schema from "effect/Schema";
import * as SchemaAST from "effect/SchemaAST";
import * as SchemaParser from "effect/SchemaParser";
import * as SchemaRepresentation from "effect/SchemaRepresentation";

// JSON has no undefined values, but the published JavaScript decoders accept
// explicit undefined for optional keys. Preserve that behavior at every depth.
function optionalValues(ast: SchemaAST.AST): SchemaAST.AST {
	const common = [
		ast.annotations,
		ast.checks,
		ast.encoding,
		ast.context,
	] as const;
	let current = ast;
	switch (ast._tag) {
		case "Any":
		case "BigInt":
		case "Boolean":
		case "Declaration":
		case "Enum":
		case "Literal":
		case "Never":
		case "Null":
		case "Number":
		case "ObjectKeyword":
		case "String":
		case "Symbol":
		case "TemplateLiteral":
		case "Undefined":
		case "UniqueSymbol":
		case "Unknown":
		case "Void":
			break;
		case "Objects":
			current = new SchemaAST.Objects(
				ast.propertySignatures.map(
					({ name, type }) =>
						new SchemaAST.PropertySignature(name, optionalValues(type)),
				),
				ast.indexSignatures.map(
					({ parameter, type }) =>
						new SchemaAST.IndexSignature(parameter, optionalValues(type)),
				),
				...common,
				ast.encodingChecks,
			);
			break;
		case "Arrays":
			current = new SchemaAST.Arrays(
				ast.isMutable,
				ast.elements.map(optionalValues),
				ast.rest.map(optionalValues),
				...common,
				ast.encodingChecks,
			);
			break;
		case "Union":
			current = new SchemaAST.Union(
				ast.types.map(optionalValues),
				ast.options,
				...common,
				ast.encodingChecks,
			);
			break;
		case "Suspend":
			current = new SchemaAST.Suspend(
				() => optionalValues(ast.thunk()),
				...common,
			);
			break;
	}
	return ast.context?.isOptional
		? Schema.optional(Schema.make<Schema.Codec<unknown>>(current)).ast
		: current;
}

/** Decode trusted public output contracts with Effect while retaining their exact wire schema. */
function schemaFromJson(json: JsonSchema.JsonSchema): Schema.Codec<unknown> {
	const imported = Schema.make<Schema.Codec<unknown>>(
		optionalValues(
			SchemaRepresentation.fromJsonSchemaDocument(
				JsonSchema.fromSchemaDraft2020_12(json),
				{ patterns: "apply" },
			).ast,
		),
	);
	const decode = SchemaParser.decodeUnknownEffect(imported, {
		onExcessProperty: "error",
	});
	const { $schema: _dialect, ...wire } = json;
	return Schema.declareConstructor<unknown>()(
		[],
		() => (input, _ast, options) =>
			decode(input, { ...options, onExcessProperty: "error" }),
		{ toCodecJson: () => undefined },
	).annotate({
		"x-dynamoi-external-schema": {
			input: wire,
			output: wire,
			transforming: false,
		},
	});
}

/** Preserve the published date-time conjunction of the output importer. */
function mcpOutputJsonSchema(schema: WireSchema) {
	const dateTime = wireJsonSchema(WireIsoDateTime({ offset: true }));
	function project(value: JsonSchema.JsonSchema): JsonSchema.JsonSchema;
	function project(value: unknown): unknown;
	function project(value: unknown): unknown {
		if (Array.isArray(value)) return value.map(project);
		if (!value || typeof value !== "object") return value;
		const node = Object.fromEntries(
			Object.entries(value).map(([key, child]) => [key, project(child)]),
		);
		if (
			node["type"] === "string" &&
			node["format"] === "date-time" &&
			typeof node["pattern"] === "string"
		) {
			const { format: _format, pattern, ...rest } = node;
			return {
				...rest,
				allOf: [{ pattern: dateTime["pattern"] }, { pattern }],
			};
		}
		return node;
	}
	return project(wireJsonSchema(schema));
}

/** Keep the released strict output codec and exact catalog projection. */
export function outputSchemaFromWire(
	schema: WireSchema,
): Schema.Codec<unknown> {
	return schemaFromJson(mcpOutputJsonSchema(schema));
}
