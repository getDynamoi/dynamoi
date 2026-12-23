// @generated from shared public contracts. Do not edit.
import * as Schema from "effect/Schema";
import { WireSchemaError } from "./errors.js";
import {
	type Json,
	renameWireReferences,
	wireSpelling,
	wireTransforming,
} from "./json-spelling.js";

export function wireProjection(schema: unknown) {
	const { $schema: _inputDialect, ...input } = compileWireJsonSchema(schema, {
		io: "input",
		unrepresentable: "any",
	});
	const { $schema: _outputDialect, ...output } = compileWireJsonSchema(schema, {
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

function isLegacyOwner(
	schema: unknown,
): schema is { toJSONSchema(options: unknown): Json } {
	return (
		schema !== null &&
		typeof schema === "object" &&
		"toJSONSchema" in schema &&
		typeof schema.toJSONSchema === "function"
	);
}

export function compileWireJsonSchema(
	schema: unknown,
	options: {
		io?: "input" | "output";
		unrepresentable?: "any" | "throw";
		target?: "draft-2020-12";
	} = {},
): Json {
	if (!Schema.isSchema(schema)) {
		if (!isLegacyOwner(schema))
			throw new WireSchemaError({ message: "Unknown wire schema owner" });
		return schema.toJSONSchema(options);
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
			...wireSpelling(document.schema, io),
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
	);
}
