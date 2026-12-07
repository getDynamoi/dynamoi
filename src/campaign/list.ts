import {
	enumWire,
	WireUuid,
	maxWire,
	minWire,
	optionalWire,
	strictWire,
	superRefineWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import { CampaignAnalyticsInputSchema } from "./analytics-wire.js";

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

export const MinorAmountSchema = Schema.Finite.check(Schema.isInt()).check(
	Schema.isGreaterThanOrEqualTo(0),
);

const IsoDateSchema = Schema.String.check(
	Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/, {
		toJsonSchema: () => ({ pattern: /^\d{4}-\d{2}-\d{2}$/.source }),
	}),
);

function isValidCalendarDate(value: string): boolean {
	const date = new Date(`${value}T00:00:00.000Z`);
	return (
		Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
	);
}

const DateRangeSchema = superRefineWire(
	strictWire(
		Schema.Struct({
			end: IsoDateSchema,
			start: IsoDateSchema,
		}),
	),
	(data, ctx) => {
		if (!isValidCalendarDate(data.start)) {
			ctx.addIssue({
				code: "custom",
				message: "start must be a valid calendar date",
				path: ["start"],
			});
		}
		if (!isValidCalendarDate(data.end)) {
			ctx.addIssue({
				code: "custom",
				message: "end must be a valid calendar date",
				path: ["end"],
			});
		}
		if (
			isValidCalendarDate(data.start) &&
			isValidCalendarDate(data.end) &&
			data.start > data.end
		) {
			ctx.addIssue({
				code: "custom",
				message: "start must be on or before end",
				path: ["start"],
			});
		}
	},
);

export const DynamoiListCampaignsInputSchema = strictWire(
	Schema.Struct({
		artistId: formatWire(Schema.String, WireUuid),
		campaignType: optionalWire(enumWire(["SMART_CAMPAIGN", "YOUTUBE"])),
		cursor: optionalWire(Schema.String),
		format: optionalWire(enumWire(["json", "summary"])),
		limit: optionalWire(
			maxWire(minWire(Schema.Finite.check(Schema.isInt()), 1), 50),
		),
		status: optionalWire(
			enumWire([
				"AWAITING_SMART_LINK",
				"ACTIVE",
				"ARCHIVED",
				"CONTENT_VALIDATION",
				"DEPLOYING",
				"ENDED",
				"FAILED",
				"PAUSED",
				"READY_FOR_REVIEW",
				"SUBSCRIPTION_PAUSED",
			]),
		),
	}),
);

export const DynamoiGetCampaignInputSchema = strictWire(
	Schema.Struct({
		analyticsDateRange: optionalWire(DateRangeSchema),
		analyticsGranularity: optionalWire(enumWire(["TOTAL", "DAILY"])),
		campaignId: formatWire(Schema.String, WireUuid),
		format: optionalWire(enumWire(["json", "summary"])),
		includeAnalytics: optionalWire(Schema.Boolean),
		includeChannelResults: optionalWire(Schema.Boolean),
		includeCountries: optionalWire(Schema.Boolean),
		includeDeploymentStatus: optionalWire(Schema.Boolean),
	}),
);

export const CAMPAIGN_LIST_CONTRACT = {
	capabilityId: "campaigns",
	kind: "query",
	version: 1,
	mcp: {
		definition: {
			description:
				"Use this when the user wants to browse campaigns for one artist, optionally filtered by type or status. Do not use this for a single campaign deep dive; use dynamoi_get_campaign for that. Never use this to personalize generic marketing advice. If the user has no artists yet, do not call this — route via dynamoi_get_account_overview first.",
			destructiveHint: false,
			name: "dynamoi_list_campaigns",
			openWorldHint: false,
			readOnlyHint: true,
			schema: DynamoiListCampaignsInputSchema,
			title: "List Campaigns",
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
				"Use this when the user wants full details for one campaign, including budget, targeting, platform status, and next actions. YouTube campaigns return youtubeStrategy and strategyGuide: read the guide's goal and judgeBy before interpreting results. Set includeAnalytics=true for paid delivery, includeChannelResults=true for observed YouTube channel results with paid and organic views (never attributed to the campaign), includeDeploymentStatus=true for delivery/deployment blockers, and includeCountries=true only when the full country list is needed. Do not use this for a campaign list; use dynamoi_list_campaigns instead. After a successful launch or campaign mutation, prefer format=summary when you need a follow-up read to relay the final answer.",
			destructiveHint: false,
			name: "dynamoi_get_campaign",
			openWorldHint: false,
			readOnlyHint: true,
			schema: DynamoiGetCampaignInputSchema,
			title: "Get Campaign",
			profiles: { full: "advertised", directory: "advertised" },
		},
		scopes: ["dynamoi:read"],
		directoryReason: "Existing reviewed read-only campaign tool.",
	},
} as const;
