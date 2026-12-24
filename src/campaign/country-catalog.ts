// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import {
	enumWire,
	maxWire,
	minWire,
	optionalWire,
	trimWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

/** @public Published npm API of `@dynamoi/mcp/campaign/country-catalog`; external consumers may import it. */
export const DynamoiListAvailableCountriesInputSchema = strictStruct({
	campaignType: enumWire(["SMART_CAMPAIGN", "YOUTUBE"]),
	cursor: optionalWire(Schema.String),
	format: optionalWire(enumWire(["json", "summary"])),
	limit: optionalWire(
		maxWire(minWire(Schema.Finite.check(Schema.isInt()), 1), 100),
	),
	query: optionalWire(maxWire(trimWire(Schema.String), 120)),
});

export const CAMPAIGN_COUNTRIES_CONTRACT = {
	capabilityId: "campaign_country_catalog",
	kind: "query",
	version: 1,
	mcp: {
		definition: {
			description:
				"Use this to check where ads can run. To find where listeners are growing, use dynamoi_get_audience_analytics. For past ad results by country, use dynamoi_get_artist_analytics. Always pass campaignType because Smart Campaign and YouTube country catalogs are different. Do not use this for generic country marketing advice.",
			destructiveHint: false,
			name: "dynamoi_list_available_countries",
			openWorldHint: false,
			readOnlyHint: true,
			schema: DynamoiListAvailableCountriesInputSchema,
			profiles: { full: "advertised", directory: "advertised" },
			title: "Find countries available for ads",
		},
		scopes: ["dynamoi:read"],
		directoryReason:
			"The reviewed read-only targeting catalogue remains advertised.",
	},
} as const;
