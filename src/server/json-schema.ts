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

/** Decode trusted generated contracts with Effect while retaining their exact wire schema. */
export function schemaFromJson(
	json: JsonSchema.JsonSchema,
): Schema.Codec<unknown> {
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
