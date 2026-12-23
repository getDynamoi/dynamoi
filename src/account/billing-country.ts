// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import {
	nullableWire,
	WireUuid,
	optionalWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

const mcp = {
	directoryReason: "Account management is full-profile only.",
	scopes: ["dynamoi:read", "dynamoi:mcp.full"],
} as const;

const profiles = { directory: "excluded", full: "advertised" } as const;

export const BILLING_COUNTRY_READ_CONTRACT = {
	capabilityId: "billing_country",
	kind: "query",
	mcp: {
		...mcp,
		definition: {
			description:
				"Read the artist billing country. Existing commercial currency stays fixed. This is not tax residency.",
			destructiveHint: false,
			name: "dynamoi_get_artist_billing_country",
			openWorldHint: false,
			profiles: { directory: "advertised", full: "advertised" },
			readOnlyHint: true,
			schema: strictStruct({ artistId: formatWire(Schema.String, WireUuid) }),
			title: "Get Artist Billing Country",
		},
		directoryReason: "Read-only billing country is directory-safe.",
		scopes: ["dynamoi:read", "dynamoi:billing.read"],
	},
	version: 1,
} as const;

export const BILLING_COUNTRY_SET_CONTRACT = {
	capabilityId: "billing_country",
	kind: "command",
	mcp: {
		...mcp,
		definition: {
			description:
				"Preview an artist checkout-currency suggestion country. Existing commercial currency stays fixed. Obtain explicit confirmation and echo expectedCountryCode with confirm=true.",
			destructiveHint: true,
			name: "dynamoi_set_artist_billing_country",
			openWorldHint: false,
			profiles,
			readOnlyHint: false,
			schema: strictStruct({
				artistId: formatWire(Schema.String, WireUuid),
				confirm: optionalWire(Schema.Boolean),
				countryCode: Schema.String,
				expectedCountryCode: nullableWire(Schema.String),
			}),
			title: "Set Artist Billing Country",
		},
	},
	version: 1,
} as const;
