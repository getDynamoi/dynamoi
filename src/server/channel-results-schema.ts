import * as Schema from "effect/Schema";
import {
	enumWire,
	nullableWire,
	optionalWire,
	strictWire,
} from "./wire-schema.generated";

const ProvenanceSchema = strictWire(
	Schema.Struct({
		asOfDate: nullableWire(Schema.String),
		attribution: Schema.Literal(
			"Observed on the channel; not attributed to the campaign.",
		),
		source: Schema.Literal("YouTube Analytics BigQuery warehouse"),
	}),
);

export const ChannelResultsSchema = Schema.Union(
	[
		strictWire(
			Schema.Struct({
				provenance: ProvenanceSchema,
				reason: Schema.String,
				status: Schema.Literal("unavailable"),
			}),
		),
		strictWire(
			Schema.Struct({
				coverage: strictWire(
					Schema.Struct({
						latestCompleteDay: Schema.String,
						observedThroughDay: nullableWire(Schema.String),
						provenance: ProvenanceSchema,
						videoMetricsThroughDay: nullableWire(Schema.String),
					}),
				),
				dateRange: strictWire(
					Schema.Struct({ end: Schema.String, start: Schema.String }),
				),
				provenance: ProvenanceSchema,
				reason: Schema.String,
				status: Schema.Literal("pending"),
			}),
		),
		strictWire(
			Schema.Struct({
				channelMetrics: strictWire(
					Schema.Struct({
						estimatedMinutesWatched: Schema.Finite,
						estimatedRevenueUsd: optionalWire(Schema.Finite),
						monetizationCompleteness: enumWire([
							"available",
							"delayed",
							"missing",
						]),
						provenance: ProvenanceSchema,
						revenueThroughDay: nullableWire(Schema.String),
						subscribersGained: nullableWire(Schema.Finite),
						subscribersLost: nullableWire(Schema.Finite),
						views: Schema.Finite,
					}),
				),
				coverage: strictWire(
					Schema.Struct({
						latestCompleteDay: Schema.String,
						missingDays: Schema.mutable(Schema.Array(Schema.String)),
						observedThroughDay: Schema.String,
						placeholderDays: Schema.mutable(Schema.Array(Schema.String)),
						provenance: ProvenanceSchema,
						trafficSourceDaysWithData: Schema.Finite,
						trafficSourcePlaceholderRows: Schema.Finite,
						videoMetricsThroughDay: nullableWire(Schema.String),
					}),
				),
				dateRange: strictWire(
					Schema.Struct({ end: Schema.String, start: Schema.String }),
				),
				playlistFunnel: strictWire(
					Schema.Struct({
						averageTimeInPlaylistSeconds: Schema.Finite,
						playlistAddsPer1kViews: nullableWire(Schema.Finite),
						playlistMetricsAvailable: optionalWire(Schema.Boolean).annotate({
							description:
								"When playlistMetricsAvailable is false, the playlist numbers are unavailable, not zero.",
						}),
						playlistStarts: Schema.Finite,
						provenance: ProvenanceSchema,
						viewsPerPlaylistStart: Schema.Finite,
					}),
				),
				status: Schema.Literal("available"),
				trafficSources: strictWire(
					Schema.Struct({
						// Other-source views include ad sessions credited to PLAYLIST or SUBSCRIBER;
						// they are not organic. Null means no traffic-source day in the window.
						advertisingSourceViews: nullableWire(Schema.Finite),
						otherSourceViews: nullableWire(Schema.Finite),
						provenance: ProvenanceSchema,
						rows: Schema.mutable(
							Schema.Array(
								strictWire(
									Schema.Struct({
										estimatedMinutesWatched: Schema.Finite,
										trafficSourceType: Schema.String,
										views: Schema.Finite,
									}),
								),
							),
						),
						scope: Schema.Literal("channel-date-aggregate"),
					}),
				),
				// The playlist waterfall uses only days with loaded channel views and ad clicks.
				// Null means no qualifying day or unavailable ad clicks.
				viewsPerAdClick: strictWire(
					Schema.Struct({
						adClicks: nullableWire(Schema.Finite),
						days: Schema.Finite,
						signal: Schema.Literal("playlist-waterfall"),
						value: nullableWire(Schema.Finite),
						views: nullableWire(Schema.Finite),
					}),
				),
			}),
		),
	],
	{ mode: "oneOf" },
).annotate({ "x-dynamoi-oneOf": true });

export type ChannelResults = typeof ChannelResultsSchema.Type;
