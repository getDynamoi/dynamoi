// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import { addWireIssue } from "../shared-schemas.js";
import {
	enumWire,
	WireUuid,
	maxWire,
	minWire,
	optionalWire,
	superRefineWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import { ToolFormatSchema } from "../account/mcp.js";

/** @public Published by the standalone SDK. */
export const DynamoiSearchInputSchema = superRefineWire(
	strictStruct({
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
	(data, ctx) => {
		if (!(data.type || data.query)) {
			addWireIssue(
				ctx,
				"query is required when type is not specified",
				"query",
			);
		}
	},
);

const definition = {
	description:
		"Use this when the user mentions an artist, release, campaign, or smart link but you do not yet know the exact record to inspect. Do not use this for analytics summaries or billing questions once you already know the target record. An empty search can mean no match or missing access. Check the artist and account before suggesting a new hub.",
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
