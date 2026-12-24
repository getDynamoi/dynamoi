// @generated from shared public contracts. Do not edit.
import { MobileAnalyticsRangeSchema } from "./smart-link-analytics.js";
import { strictStruct } from "../wire-collections.js";
import {
	enumWire,
	WireIsoDate,
	WireUuid,
	defaultWire,
	extendWire,
	maxWire,
	minWire,
	optionalWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

/** @public Published by the standalone SDK. */
export const AudienceExportQuerySchema = strictStruct({
	start: optionalWire(WireIsoDate),
	end: optionalWire(WireIsoDate),
	range: defaultWire(MobileAnalyticsRangeSchema, "30d"),
	sortKey: defaultWire(
		enumWire(["date", "service", "country", "subscriptionType"]),
		"date",
	),
	sortDirection: defaultWire(enumWire(["asc", "desc"]), "desc"),
	service: optionalWire(enumWire(["SPOTIFY", "APPLE"])),
	tier: optionalWire(enumWire(["FREE", "PAID"])),
	country: optionalWire(
		maxWire(minWire(trimWire(Schema.String), 1), 100).check(
			Schema.isPattern(/^[^\r\n]+$/, {
				toJsonSchema: () => ({ pattern: /^[^\r\n]+$/.source }),
			}),
		),
	),
	locale: defaultWire(
		maxWire(minWire(Schema.String, 2), 100).check(
			Schema.isPattern(/^[a-zA-Z0-9-]+$/, {
				toJsonSchema: () => ({ pattern: /^[a-zA-Z0-9-]+$/.source }),
			}),
		),
		"en",
	),
	timeZone: defaultWire(
		maxWire(minWire(Schema.String, 1), 100).check(
			Schema.isPattern(/^[a-zA-Z0-9_+:/-]+$/, {
				toJsonSchema: () => ({ pattern: /^[a-zA-Z0-9_+:/-]+$/.source }),
			}),
		),
		"UTC",
	),
	timestampLocale: defaultWire(
		maxWire(minWire(Schema.String, 2), 100).check(
			Schema.isPattern(/^[a-zA-Z0-9-]+$/, {
				toJsonSchema: () => ({ pattern: /^[a-zA-Z0-9-]+$/.source }),
			}),
		),
		"en-US",
	),
});

/** @public Published by the standalone SDK. */
export const AudienceExportInputSchema = extendWire(AudienceExportQuerySchema, {
	artistId: formatWire(Schema.String, WireUuid),
});

export const AUDIENCE_ROWS_EXPORT_CONTRACT = {
	capabilityId: "audience_rows_export",
	kind: "query",
	version: 1,
	mcp: {
		definition: {
			name: "dynamoi_export_audience_rows",
			title: "Export private audience data",
			description:
				"Export the current authorized artist's audience rows as a spreadsheet-safe CSV document. This is a private bulk export, including only the existing unmasked provider email fields. Specify an inclusive UTC start/end pair or range=7d,30d,90d,180d,365d, with optional service, tier, country and sort. Returns exact CSV content, filename, row count and export completion time. It does not send the file or contact anyone. An unavailable read is an error, never an empty successful export.",
			schema: AudienceExportInputSchema,
			profiles: { directory: "excluded", full: "advertised" },
			readOnlyHint: true,
			destructiveHint: false,
			openWorldHint: false,
		},
		directoryReason:
			"Private bulk audience records and provider email fields are restricted to the authenticated full profile.",
		scopes: ["dynamoi:read", "dynamoi:mcp.full"],
	},
} as const;
