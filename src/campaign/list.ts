// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import { OptionalCampaignStatusSchema } from "../shared-schemas.js";
import { NonNegativeInteger } from "../integer-wire.js";
import {
	enumWire,
	WireUuid,
	maxWire,
	minWire,
	optionalWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import { CampaignAnalyticsInputSchema } from "./analytics-wire.js";
import { DateRangeSchema } from "../insights/smart-link-analytics.js";

export const WIRE_CATALOG_CURRENCIES = [
	"USD",
	"EUR",
	"GBP",
	"CAD",
	"AUD",
	"MXN",
	"BRL",
	"JPY",
	"AED",
	"CHF",
	"CLP",
	"COP",
	"CZK",
	"DKK",
	"EGP",
	"HKD",
	"HUF",
	"IDR",
	"ILS",
	"INR",
	"KRW",
	"KZT",
	"MYR",
	"NGN",
	"NOK",
	"NZD",
	"PEN",
	"PHP",
	"PKR",
	"PLN",
	"QAR",
	"RON",
	"SAR",
	"SEK",
	"SGD",
	"THB",
	"TRY",
	"TWD",
	"TZS",
	"VND",
	"ZAR",
	"AFN",
	"ALL",
	"AMD",
	"ANG",
	"AOA",
	"ARS",
	"AWG",
	"AZN",
	"BAM",
	"BBD",
	"BDT",
	"BIF",
	"BMD",
	"BND",
	"BOB",
	"BSD",
	"BWP",
	"BYN",
	"BZD",
	"CDF",
	"CRC",
	"CVE",
	"DJF",
	"DOP",
	"DZD",
	"ETB",
	"FJD",
	"FKP",
	"GEL",
	"GHS",
	"GIP",
	"GMD",
	"GNF",
	"GTQ",
	"GYD",
	"HNL",
	"HTG",
	"IQD",
	"ISK",
	"JMD",
	"JOD",
	"KES",
	"KGS",
	"KHR",
	"KMF",
	"KYD",
	"LAK",
	"LKR",
	"LRD",
	"LSL",
	"MAD",
	"MDL",
	"MGA",
	"MKD",
	"MMK",
	"MNT",
	"MOP",
	"MUR",
	"MVR",
	"MWK",
	"MZN",
	"NAD",
	"NIO",
	"NPR",
	"PAB",
	"PGK",
	"PYG",
	"RSD",
	"RWF",
	"SBD",
	"SCR",
	"SHP",
	"SLE",
	"SOS",
	"SRD",
	"STD",
	"SZL",
	"TJS",
	"TOP",
	"TTD",
	"UAH",
	"UGX",
	"UYU",
	"UZS",
	"VUV",
	"WST",
	"XAF",
	"XCD",
	"XCG",
	"XOF",
	"XPF",
	"YER",
	"ZMW",
] as const;

export const WireCatalogCurrencySchema = enumWire(WIRE_CATALOG_CURRENCIES);

export const CurrencyExponentSchema = maxWire(
	minWire(Schema.Finite.check(Schema.isInt()), 0),
	3,
);

export const MinorAmountSchema = NonNegativeInteger;

/** @public Published npm API of `@dynamoi/mcp/campaign/list`; external consumers may import it. */
export const DynamoiListCampaignsInputSchema = strictStruct({
	artistId: formatWire(Schema.String, WireUuid),
	campaignType: optionalWire(enumWire(["SMART_CAMPAIGN", "YOUTUBE"])),
	cursor: optionalWire(Schema.String),
	format: optionalWire(enumWire(["json", "summary"])),
	limit: optionalWire(
		maxWire(minWire(Schema.Finite.check(Schema.isInt()), 1), 50),
	),
	status: OptionalCampaignStatusSchema,
});

/** @public Published npm API of `@dynamoi/mcp/campaign/list`; external consumers may import it. */
export const DynamoiGetCampaignInputSchema = strictStruct({
	analyticsDateRange: optionalWire(DateRangeSchema).annotate({
		description:
			"Inclusive reporting dates for paid delivery. Request includeAnalytics.",
	}),
	analyticsGranularity: optionalWire(enumWire(["TOTAL", "DAILY"])).annotate({
		description:
			"Use DAILY to inspect gaps or compare launch periods, TOTAL for the whole range.",
	}),
	campaignId: formatWire(Schema.String, WireUuid),
	format: optionalWire(enumWire(["json", "summary"])),
	includeAnalytics: optionalWire(Schema.Boolean).annotate({
		description:
			"Request paid campaign results. Channel growth requires the YouTube dashboard.",
	}),
	includeCountries: optionalWire(Schema.Boolean).annotate({
		description:
			"Include the campaign’s list of countries. For results by country use an artist analytics breakdown.",
	}),
	includeDeploymentStatus: optionalWire(Schema.Boolean).annotate({
		description:
			"Check delivery blockers when a campaign never started or stopped.",
	}),
});

export const CAMPAIGN_LIST_CONTRACT = {
	capabilityId: "campaigns",
	kind: "query",
	version: 1,
	mcp: {
		definition: {
			description:
				"Find an artist’s campaigns by type or status. For comparisons by ad, country or placement use dynamoi_get_artist_analytics. Do not use this for a single campaign deep dive; use dynamoi_get_campaign for that. Never use this to personalize generic marketing advice. If the user has no artists yet, do not call this — route via dynamoi_get_account_overview first.",
			destructiveHint: false,
			name: "dynamoi_list_campaigns",
			openWorldHint: false,
			readOnlyHint: true,
			schema: DynamoiListCampaignsInputSchema,
			title: "Find my campaigns",
			profiles: { full: "advertised", directory: "advertised" },
		},
		scopes: ["dynamoi:read"],
		directoryReason: "Existing reviewed read-only campaign tool.",
	},
} as const;

export const CAMPAIGN_DETAIL_CONTRACT = {
	analyticsInputSchema: CampaignAnalyticsInputSchema,
	capabilityId: "smart_campaign_location",
	kind: "query",
	version: 1,
	mcp: {
		definition: {
			description:
				"Use this to check one campaign’s results, budget, targeting or delivery status, including why an ad stopped. YouTube campaigns return youtubeStrategy and strategyGuide: read the guide's goal and judgeBy before interpreting results. Set includeAnalytics=true for paid delivery, includeDeploymentStatus=true for delivery/deployment blockers, and includeCountries=true only when the full country list is needed. Do not use this for a campaign list; use dynamoi_list_campaigns instead. Use format=summary for a short follow-up. A workspace link alone does not confirm launch.",
			destructiveHint: false,
			name: "dynamoi_get_campaign",
			openWorldHint: false,
			readOnlyHint: true,
			schema: DynamoiGetCampaignInputSchema,
			title: "Check one campaign",
			profiles: { full: "advertised", directory: "advertised" },
		},
		scopes: ["dynamoi:read"],
		directoryReason: "Existing reviewed read-only campaign tool.",
	},
} as const;
