import { Effect } from "effect";
import { cliError } from "./errors.js";
import type { Tool } from "./mcp.js";
import { commandName } from "./tools.js";

const words = (value: string): string[] =>
	value.toLowerCase().match(/[a-z0-9]+/gu) ?? [];
const stopWords = new Set([
	"a",
	"an",
	"and",
	"by",
	"for",
	"gets",
	"how",
	"i",
	"in",
	"is",
	"me",
	"my",
	"of",
	"on",
	"should",
	"show",
	"the",
	"to",
	"what",
	"which",
	"with",
]);

/** Search only the current server catalog; selection never grants call authority. */
export function searchCatalog(tools: Tool[], query: string, limit = 10) {
	const terms = [
		...new Set(words(query).filter((term) => !stopWords.has(term))),
	];
	const exact = query.trim().toLowerCase();
	const matches = tools
		.map((tool) => {
			const name = new Set(words(tool.name));
			const title = new Set(words(tool.title ?? ""));
			const description = new Set(words(tool.description ?? ""));
			// Favor multiple task words in the opening sentence ahead of an incidental
			// name hit, e.g. "clicks by country" versus "billing country".
			const lead = words(tool.description?.split(/[.!?]/u, 1)[0] ?? "");
			const matchesInLead = terms.filter((term) => lead.includes(term)).length;
			// A two-word task should outweigh one incidental name and title hit.
			// Prefer focused descriptions when the same words appear in both.
			const taskScore =
				matchesInLead >= 2 && matchesInLead === terms.length
					? 6 * matchesInLead + matchesInLead / lead.length
					: 0;
			const direct =
				commandName(tool) === exact ? 2 : Number(tool.name === exact);
			const score = terms.reduce(
				(sum, term) =>
					sum +
					(name.has(term) ? 8 : 0) +
					(title.has(term) ? 4 : 0) +
					(description.has(term) ? 1 : 0),
				0,
			);
			return {
				direct,
				score: score + taskScore,
				tool,
			};
		})
		.filter((item) => item.direct || item.score > 0)
		.sort(
			(left, right) =>
				right.direct - left.direct ||
				right.score - left.score ||
				left.tool.name.localeCompare(right.tool.name),
		);
	return {
		query,
		tools: matches.slice(0, limit).map(({ tool }) => ({
			command: commandName(tool),
			description: (tool.description ?? "").slice(0, 240),
			name: tool.name,
			readOnly: tool.annotations?.readOnlyHint ?? null,
			schemaCommand: `dynamoi help ${commandName(tool)} --json`,
			title: tool.title ?? null,
		})),
		totalMatches: matches.length,
	};
}

export const parseCatalogArgs = Effect.fn("cli.parseCatalogArgs")(function* (
	args: string[],
) {
	let query: string | undefined;
	let limit = 10;
	let json = false;
	for (let index = 0; index < args.length; index += 1) {
		const arg = args[index] as string;
		if (arg === "--json") {
			json = true;
			continue;
		}
		const equals = arg.indexOf("=");
		const flag = equals < 0 ? arg : arg.slice(0, equals);
		if (flag !== "--query" && flag !== "--limit") {
			return yield* cliError(
				`Unknown tools flag ${flag}. Use --query, --limit or --json.`,
			);
		}
		if (equals < 0) {
			index += 1;
		}
		const value = equals < 0 ? args[index] : arg.slice(equals + 1);
		if (value === undefined || value.startsWith("--")) {
			return yield* cliError(`${flag} needs a value.`);
		}
		if (flag === "--query") {
			query = value;
		} else {
			limit = Number(value);
		}
	}
	if (
		query === undefined &&
		args.some((arg) => arg === "--limit" || arg.startsWith("--limit="))
	) {
		return yield* cliError("--limit requires --query.");
	}
	return { json, limit, query };
});
export const validateCatalogSearch = Effect.fn("cli.validateCatalogSearch")(
	function* (query: string, limit: number) {
		if (!query.trim() || query.length > 256) {
			return yield* cliError("--query must contain 1 to 256 characters.");
		}
		if (!Number.isInteger(limit) || limit < 1 || limit > 10) {
			return yield* cliError("--limit must be an integer from 1 to 10.");
		}
	},
);

export function renderCatalogSearch(
	result: ReturnType<typeof searchCatalog>,
): string {
	return [
		`${result.tools.length} of ${result.totalMatches} keyword matches`,
		...result.tools.map(
			(tool) => `${tool.command.padEnd(40)}${tool.description}`,
		),
		"Use dynamoi help <tool> --json for its complete schema.",
	].join("\n");
}
