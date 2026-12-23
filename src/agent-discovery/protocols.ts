// @generated from shared public contracts. Do not edit.
import * as Schema from "effect/Schema";
import { strictWire, trimmedWireString } from "../wire-schema.js";

/** @public Published npm API of `@dynamoi/mcp/agent-discovery/protocols`; external consumers may import it. */
export const DynamoiOpenAiSearchInputSchema = strictWire(
	Schema.Struct({ query: trimmedWireString(1, 120) }),
);

/** @public Published npm API of `@dynamoi/mcp/agent-discovery/protocols`; external consumers may import it. */
export const DynamoiOpenAiFetchInputSchema = strictWire(
	Schema.Struct({ id: trimmedWireString(1, 200) }),
);

const searchDefinition = {
	// OpenAI ChatGPT Connectors / Deep Research expects a tool literally
	// named `search` returning {results: [{id, title, text?, url?}]}. This
	// is the same data dynamoi_search returns, reshaped for OpenAI Deep
	// Research citation flows. ChatGPT will not call this tool directly in
	// regular chat — it picks dynamoi_search by description.
	description:
		"OpenAI ChatGPT Deep Research / Connectors search contract. Returns matching Dynamoi artists, campaigns, and Smart Links so they can be cited in a deep-research session. For regular ChatGPT chat use dynamoi_search instead.",
	destructiveHint: false,
	name: "search",
	openWorldHint: false,
	readOnlyHint: true,
	schema: DynamoiOpenAiSearchInputSchema,
	title: "Search (OpenAI Connectors)",
} as const;

const fetchDefinition = {
	// OpenAI Deep Research follow-up tool: given an id returned by `search`,
	// returns the full record so it can be cited.
	description:
		"OpenAI ChatGPT Deep Research / Connectors fetch contract. Given an id returned by `search` (formatted as 'artist:<uuid>', 'campaign:<uuid>', or 'smartlink:<uuid>'), returns the full record for citation.",
	destructiveHint: false,
	name: "fetch",
	openWorldHint: false,
	readOnlyHint: true,
	schema: DynamoiOpenAiFetchInputSchema,
	title: "Fetch (OpenAI Connectors)",
} as const;

export const OPENAI_SEARCH_CONTRACT = {
	capabilityId: "agent_protocol_search",
	kind: "query",
	version: 1,
	mcp: {
		definition: {
			...searchDefinition,
			profiles: { full: "advertised", directory: "advertised" },
		},
		scopes: ["dynamoi:read"],
		directoryReason:
			"Existing scope-checked citation search remains advertised.",
	},
} as const;

export const OPENAI_FETCH_CONTRACT = {
	capabilityId: "agent_protocol_fetch",
	kind: "query",
	version: 1,
	mcp: {
		definition: {
			...fetchDefinition,
			profiles: { full: "advertised", directory: "advertised" },
		},
		scopes: ["dynamoi:read"],
		directoryReason:
			"Existing scope-checked citation fetch remains advertised.",
	},
} as const;
