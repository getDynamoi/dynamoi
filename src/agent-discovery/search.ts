import {
	enumWire,
	WireUuid,
	maxWire,
	minWire,
	optionalWire,
	strictWire,
	superRefineWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import { ToolFormatSchema } from "../account/mcp.js";

export const DynamoiSearchInputSchema = superRefineWire(
	strictWire(
		Schema.Struct({
			artistId: optionalWire(formatWire(Schema.String, WireUuid)),
			cursor: optionalWire(Schema.String),
			format: optionalWire(ToolFormatSchema),
			includeArchived: optionalWire(Schema.Boolean),
			limit: optionalWire(
				maxWire(minWire(Schema.Finite.check(Schema.isInt()), 1), 50),
			),
			query: optionalWire(maxWire(trimWire(Schema.String), 120)),
			type: optionalWire(enumWire(["artist", "campaign", "smartlink"])),
		}),
	),
	(data, ctx) => {
		if (!(data.type || data.query)) {
			ctx.addIssue({
				code: "custom",
				message: "query is required when type is not specified",
				path: ["query"],
			});
		}
	},
);

const definition = {
	description:
		"Use this when the user mentions an artist, release, campaign, or smart link but you do not yet know the exact record to inspect. Do not use this for analytics summaries or billing questions once you already know the target record. If the result is empty for a brand-new user (no artists yet), do not respond 'no records found' as a terminal answer — instead suggest creating their first artist hub via dynamoi_create_smart_links_from_spotify_artist.",
	destructiveHint: false,
	name: "dynamoi_search",
	openWorldHint: false,
	readOnlyHint: true,
	schema: DynamoiSearchInputSchema,
	title: "Search Dynamoi",
} as const;

export const AGENT_SEARCH_CONTRACT = {
	capabilityId: "agent_discovery",
	kind: "query",
	version: 1,
	mcp: {
		definition: {
			...definition,
			profiles: { full: "advertised", directory: "advertised" },
		},
		scopes: ["dynamoi:read"],
		directoryReason:
			"Existing ranked, authorized customer search remains advertised.",
	},
} as const;
