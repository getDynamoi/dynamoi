// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import {
	shortAnalyticsPeriods,
	extendedAnalyticsPeriods,
	SmartLinkAnalyticsDateRangeSchema,
} from "./smart-link-analytics.js";
import { addWireIssue } from "../shared-schemas.js";
import {
	enumWire,
	defaultWire,
	WireUuid,
	optionalWire,
	superRefineWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const AUDIENCE_ANALYTICS_CONTRACT = {
	capabilityId: "ios_audience_analytics",
	kind: "query",
	mcp: {
		definition: {
			description:
				"Use this to find where an artist’s audience is growing. For places ads can run, use dynamoi_list_available_countries. For ad results by country, use dynamoi_get_artist_analytics. Compare matching periods and check campaign costs separately. Includes country, service, paid/free tier and daily trends. Use range=7d, 30d (default), or 90d, history=180d, 365d or max for available history, or dateRange with inclusive UTC start and end up to 366 days. For year-over-year comparisons use matching dates in separate calls. Check availableRange, sourceStatus and dataThroughDate first. These are audience records, not unique listeners or ad conversions. Never count missing history as zero.",
			destructiveHint: false,
			name: "dynamoi_get_audience_analytics",
			openWorldHint: false,
			profiles: { directory: "advertised", full: "advertised" },
			readOnlyHint: true,
			schema: superRefineWire(
				strictStruct({
					artistId: formatWire(Schema.String, WireUuid),
					range: defaultWire(enumWire(shortAnalyticsPeriods), "30d").annotate({
						description:
							"Recent audience trends. Defaults to 30 days. Omit when requesting history or exact dates.",
					}),
					history: optionalWire(
						enumWire([...extendedAnalyticsPeriods, "max"]),
					).annotate({
						description:
							"Longer lookback or all available history. Check availableRange and dataThroughDate before comparing.",
					}),
					dateRange: optionalWire(SmartLinkAnalyticsDateRangeSchema).annotate({
						description:
							"Inclusive UTC dates up to 366 days. Request matching periods separately for a year-over-year comparison.",
					}),
				}),
				(value, ctx) => {
					if (value.dateRange && value.history)
						addWireIssue(ctx, "Choose either history or dateRange.", "history");
					if ((value.dateRange || value.history) && value.range !== "30d")
						addWireIssue(
							ctx,
							"Omit range when using history or dateRange.",
							"range",
						);
				},
			),
			title: "See where an audience is growing",
		},
		directoryReason:
			"Read-only streaming audience analytics are directory-safe.",
		scopes: ["dynamoi:read"],
	},
	version: 1,
} as const;
