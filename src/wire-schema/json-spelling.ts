import { WireSchemaError } from "./errors.js";

export type Json = Record<string, unknown>;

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

// Only these JSON Schema keywords contain child schemas. Values in examples,
// defaults and annotations are application data, even if they resemble schemas.
const schemaMaps = [
	"properties",
	"patternProperties",
	"$defs",
	"definitions",
	"dependentSchemas",
];
const schemaLists = ["allOf", "anyOf", "oneOf", "prefixItems"];
const singleSchemas = [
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
];

/** Each caller owns a fresh, shallow copy. Rebuild every visited collection. */
function mapWireChildren(
	node: Json,
	visit: (child: unknown) => unknown,
	definitions?: ReadonlyMap<string, string>,
) {
	for (const key of schemaMaps) {
		const children = node[key];
		if (children && typeof children === "object" && !Array.isArray(children))
			node[key] = Object.fromEntries(
				Object.entries(children).map(([name, child]) => [
					key === "$defs" ? (definitions?.get(name) ?? name) : name,
					visit(child),
				]),
			);
	}
	for (const key of schemaLists) {
		const children = node[key];
		if (Array.isArray(children)) node[key] = children.map(visit);
	}
	for (const key of singleSchemas)
		if (Object.hasOwn(node, key)) node[key] = visit(node[key]);
	return node;
}

export function wireTransforming(value: unknown): boolean {
	if (!value || typeof value !== "object") return false;
	const node = value as Json;
	if (node["x-dynamoi-transforming"] === true) return true;
	for (const key of schemaMaps) {
		const children = node[key];
		if (
			children &&
			typeof children === "object" &&
			!Array.isArray(children) &&
			Object.values(children).some(wireTransforming)
		)
			return true;
	}
	for (const key of schemaLists)
		if (Array.isArray(node[key]) && node[key].some(wireTransforming))
			return true;
	for (const key of singleSchemas)
		if (Object.hasOwn(node, key) && wireTransforming(node[key])) return true;
	return false;
}

/** Legacy wire spelling only; Effect owns schema derivation and validation. */
export function wireSpelling(value: unknown, io: "input" | "output"): unknown {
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
			throw new WireSchemaError({
				message:
					"Effect optional JSON representation changed; re-prove wire parity",
			});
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
	let node = mapWireChildren({ ...raw }, (child) => wireSpelling(child, io));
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
		if (node["additionalProperties"] === true && !passthrough && !recordKey) {
			if (io === "input") delete node["additionalProperties"];
			else node["additionalProperties"] = false;
		}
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

export function renameWireReferences(
	value: unknown,
	names: ReadonlyMap<string, string>,
): unknown {
	if (!value || typeof value !== "object") return value;
	const node = { ...(value as Json) };
	if (typeof node["$ref"] === "string" && node["$ref"].startsWith("#/$defs/")) {
		const name = node["$ref"].slice("#/$defs/".length);
		node["$ref"] = "#/$defs/" + (names.get(name) ?? name);
	}
	return mapWireChildren(
		node,
		(child) => renameWireReferences(child, names),
		names,
	);
}
