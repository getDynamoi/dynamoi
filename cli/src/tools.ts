import { openSync, closeSync, fstatSync, readSync, constants } from "node:fs";
import { Effect } from "effect";
import { cliError, parseJson, fromError } from "./errors.js";
import type { JsonSchema, Tool } from "./mcp.js";

/** The live catalog and generated coverage use the same command eligibility. */
export const isToolCommand = (tool: Pick<Tool, "name">): boolean =>
	tool.name.startsWith("dynamoi_") ||
	tool.name === "search" ||
	tool.name === "fetch";

/** `dynamoi_get_campaign` is `dynamoi get-campaign`. */
export const commandName = (tool: Tool): string =>
	["search", "fetch"].includes(tool.name)
		? `openai-${tool.name}`
		: tool.name.replace(/^dynamoi_/u, "").replaceAll("_", "-");

export const flagName = (property: string): string =>
	property.replace(/([a-z0-9])([A-Z])/gu, "$1-$2").toLowerCase();

const properties = (tool: Tool) =>
	Object.entries(tool.inputSchema.properties ?? {});

const kind = (schema: JsonSchema | boolean): string => {
	if (typeof schema === "boolean") return "json";
	if (schema.const === true) {
		return "boolean";
	}
	const type = typeof schema.type === "string" ? schema.type : schema.type?.[0];
	return type ?? "json";
};

/** Fields a user must grant: confirmations, authorizations and accepted terms. */
const isConsentField = (property: string): boolean =>
	/^(confirm|authorize|accepted?)/u.test(property);

const convert = Effect.fn("cli.convertFlag")(function* (
	property: string,
	schema: JsonSchema | boolean,
	raw: string,
) {
	switch (kind(schema)) {
		case "string":
			return raw;
		case "integer":
		case "number": {
			const value = Number(raw);
			if (raw.trim() === "" || Number.isNaN(value)) {
				return yield* cliError(`--${flagName(property)} must be a number.`);
			}
			return value;
		}
		case "boolean":
			if (raw !== "true" && raw !== "false") {
				return yield* cliError(
					`--${flagName(property)} must be true or false.`,
				);
			}
			return raw === "true";
		default:
			return yield* parseJson(raw).pipe(Effect.orElseSucceed(() => raw));
	}
});

// Only an explicit local flag can read a file. Never interpret tool output or
// a JSON field as a path. Bound the read even if the file changes after stat.
function fileBytes(path: string, maxLength: number) {
	return Effect.try({
		try: () => {
			const fd = openSync(path, constants.O_RDONLY | constants.O_NONBLOCK);
			try {
				const info = fstatSync(fd);
				const limit = Math.min(3 * 1024 * 1024, Math.floor(maxLength / 4) * 3);
				if (!info.isFile() || info.size < 1 || info.size > limit) return null;
				const bytes = Buffer.alloc(info.size);
				let offset = 0;
				while (offset < bytes.length) {
					const count = readSync(
						fd,
						bytes,
						offset,
						bytes.length - offset,
						null,
					);
					if (!count) return null;
					offset += count;
				}
				return bytes.toString("base64");
			} finally {
				closeSync(fd);
			}
		},
		catch: fromError,
	});
}

export type ParsedArgs = {
	flags: Record<string, unknown>;
	global: { help: boolean; json: boolean };
};

/** Builds a tool's arguments from `--flag value` pairs using only its input schema. */
export const parseArgs = Effect.fn("cli.parseArgs")(function* (
	tool: Tool,
	argv: string[],
) {
	const byFlag = new Map(
		properties(tool).map(([p, s]) => [flagName(p), [p, s] as const]),
	);
	const parsed: ParsedArgs = {
		flags: {},
		global: { help: false, json: false },
	};
	let i = 0;
	const nextValue = (message: string) =>
		Effect.suspend(() => {
			const value = argv[i + 1];
			if (value === undefined || value.startsWith("--")) {
				return Effect.fail(cliError(message));
			}
			i += 1;
			return Effect.succeed(value);
		});
	for (; i < argv.length; i += 1) {
		const arg = argv[i] as string;
		if (!arg.startsWith("--")) {
			return yield* cliError(
				`Unexpected argument "${arg}". Flags start with --.`,
			);
		}
		const eq = arg.indexOf("=");
		let name = arg.slice(2, eq === -1 ? undefined : eq);
		let inline = eq === -1 ? undefined : arg.slice(eq + 1);
		if (name === "json" || name === "help") {
			parsed.global[name] = true;
			continue;
		}
		if (name === "base64-file" && !byFlag.has(name) && byFlag.has("base64")) {
			const schema = byFlag.get("base64")?.[1];
			const path =
				inline ?? (yield* nextValue("--base64-file needs a file path."));
			if (!schema || typeof schema === "boolean" || !schema.maxLength)
				return yield* cliError(
					"This command does not accept a bounded upload.",
				);
			const encoded = yield* fileBytes(path, schema.maxLength);
			if (!encoded)
				return yield* cliError(
					"Choose a nonempty file within the upload limit.",
				);
			parsed.flags["base64"] = encoded;
			continue;
		}
		if (name === "input") {
			const value =
				inline ?? (yield* nextValue("--input needs a JSON object value."));
			const inputValue = yield* parseJson(value);
			if (
				typeof inputValue !== "object" ||
				inputValue === null ||
				Array.isArray(inputValue)
			) {
				return yield* cliError("--input must be a JSON object.");
			}
			for (const [key, entry] of Object.entries(inputValue)) {
				if (
					key === "__proto__" ||
					key === "constructor" ||
					key === "prototype"
				) {
					continue;
				}
				parsed.flags[key] = entry;
			}
			continue;
		}
		let negated = false;
		if (
			!byFlag.has(name) &&
			name.startsWith("no-") &&
			byFlag.has(name.slice(3))
		) {
			name = name.slice(3);
			negated = true;
		}
		const entry = byFlag.get(name);
		if (!entry) {
			return yield* cliError(
				`Unknown flag --${name}. Try \`dynamoi help ${commandName(tool)}\`.`,
			);
		}
		const [property, schema] = entry;
		if (kind(schema) === "boolean") {
			inline ??= negated ? "false" : "true";
			parsed.flags[property] = yield* convert(property, schema, inline);
			continue;
		}
		const raw = inline ?? (yield* nextValue(`--${name} needs a value.`));
		if (kind(schema) === "array") {
			const itemSchema = typeof schema === "boolean" ? undefined : schema.items;
			const itemKind = itemSchema ? kind(itemSchema) : "string";
			const items =
				itemKind === "json" || itemKind === "object" ? [raw] : raw.split(",");
			const list = (parsed.flags[property] as unknown[] | undefined) ?? [];
			parsed.flags[property] = [
				...list,
				...(itemSchema
					? yield* Effect.forEach(
							items,
							(item) => convert(property, itemSchema, item),
							{ concurrency: 1 },
						)
					: items),
			];
			continue;
		}
		parsed.flags[property] = yield* convert(property, schema, raw);
	}
	return parsed;
});

export function missingRequired(
	tool: Tool,
	args: Record<string, unknown>,
): string[] {
	return (tool.inputSchema.required ?? []).filter((p) => args[p] === undefined);
}

/**
 * Required consent fields the user left unset. Boolean ones can be granted at an
 * interactive prompt; any other (consent version or hash) must be passed explicitly.
 */
export function pendingConsent(tool: Tool, args: Record<string, unknown>) {
	const pending = missingRequired(tool, args).filter(isConsentField);
	const schemas = tool.inputSchema.properties ?? {};
	return {
		askable: pending.filter((p) => kind(schemas[p] ?? {}) === "boolean"),
		explicit: pending.filter((p) => kind(schemas[p] ?? {}) !== "boolean"),
	};
}

export function describeTool(tool: Tool): string {
	const required = new Set(tool.inputSchema.required ?? []);
	const lines = [
		`dynamoi ${commandName(tool)}`,
		"",
		tool.description ?? tool.title ?? "",
		"",
	];
	const rows = properties(tool);
	if (rows.length > 0) {
		lines.push("Flags:");
	}
	for (const [property, schema] of rows) {
		const detail = typeof schema === "boolean" ? {} : schema;
		const type = detail.enum ? detail.enum.join("|") : kind(schema);
		const note = [
			required.has(property) ? "required" : "",
			detail.description ?? "",
		]
			.filter(Boolean)
			.join(". ");
		lines.push(`  --${flagName(property)} <${type}>${note ? `  ${note}` : ""}`);
	}
	lines.push(
		"",
		"Also: --json for machine output, --input '<json>' for the whole argument object.",
	);
	return lines.join("\n");
}
