// @generated from shared public contracts. Do not edit.
import { nullableWire, extendWire, minWire } from "../wire-schema.js";
import * as Schema from "effect/Schema";

/** @public Published by the standalone SDK. */
export const MetaDailyMetricBaseSchema = Schema.Struct({
	adRecallers: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	adRecallRate: nullableWire(minWire(Schema.Finite, 0)),
	comments: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	date: Schema.String.check(
		Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/, {
			toJsonSchema: () => ({ pattern: /^\d{4}-\d{2}-\d{2}$/.source }),
			...{
				error: "Expected account reporting date in YYYY-MM-DD",
			},
		}),
	),
	follows: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	impressions: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	inlinePostEngagements: nullableWire(
		minWire(Schema.Finite.check(Schema.isInt()), 0),
	),
	landingPageViews: nullableWire(
		minWire(Schema.Finite.check(Schema.isInt()), 0),
	),
	likes: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	/** Additive link-click events, independent of distinct people. */
	linkClicks: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	outboundClicks: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	postSaves: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	profileVisits: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	reach: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	saves: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	shares: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	thruPlays: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	uniqueClicks: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	uniqueOutboundClicks: nullableWire(
		minWire(Schema.Finite.check(Schema.isInt()), 0),
	),
	video2SecViews: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	video30SecViews: nullableWire(
		minWire(Schema.Finite.check(Schema.isInt()), 0),
	),
	videoAvgWatchTime: nullableWire(minWire(Schema.Finite, 0)),
	videoP25: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	videoP50: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	videoP75: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	videoP95: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	videoP100: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	videoPlays: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
});

/** @public Published by the standalone SDK. */
export const MetaDailyMetricSchema = extendWire(MetaDailyMetricBaseSchema, {
	spend: nullableWire(minWire(Schema.Finite, 0)),
});

/** @public Published by the standalone SDK. */
export const MetaAnalyticsBaseSchema = Schema.Struct({
	averageAdRecallRate: nullableWire(minWire(Schema.Finite, 0)),
	averageSaveRate: nullableWire(minWire(Schema.Finite, 0)),
	averageVideoWatchTime: nullableWire(minWire(Schema.Finite, 0)),
	totalAdRecallers: nullableWire(
		minWire(Schema.Finite.check(Schema.isInt()), 0),
	),
	totalComments: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	totalFollows: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	totalImpressions: nullableWire(
		minWire(Schema.Finite.check(Schema.isInt()), 0),
	),
	totalInlinePostEngagements: nullableWire(
		minWire(Schema.Finite.check(Schema.isInt()), 0),
	),
	totalLandingPageViews: nullableWire(
		minWire(Schema.Finite.check(Schema.isInt()), 0),
	),
	totalLikes: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	totalLinkClicks: nullableWire(
		minWire(Schema.Finite.check(Schema.isInt()), 0),
	),
	totalOutboundClicks: nullableWire(
		minWire(Schema.Finite.check(Schema.isInt()), 0),
	),
	totalPostSaves: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	totalProfileVisits: nullableWire(
		minWire(Schema.Finite.check(Schema.isInt()), 0),
	),
	totalReach: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	totalSaves: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	totalShares: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	totalThruPlays: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	totalUniqueClicks: nullableWire(
		minWire(Schema.Finite.check(Schema.isInt()), 0),
	),
	totalUniqueOutboundClicks: nullableWire(
		minWire(Schema.Finite.check(Schema.isInt()), 0),
	),
	totalVideo2SecViews: nullableWire(
		minWire(Schema.Finite.check(Schema.isInt()), 0),
	),
	totalVideo30SecViews: nullableWire(
		minWire(Schema.Finite.check(Schema.isInt()), 0),
	),
	totalVideoP25: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	totalVideoP50: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	totalVideoP75: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	totalVideoP95: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	totalVideoP100: nullableWire(minWire(Schema.Finite.check(Schema.isInt()), 0)),
	totalVideoPlays: nullableWire(
		minWire(Schema.Finite.check(Schema.isInt()), 0),
	),
});

export const MetaAnalyticsDataSchema = extendWire(MetaAnalyticsBaseSchema, {
	dailyMetrics: Schema.mutable(Schema.Array(MetaDailyMetricSchema)),
	totalSpend: nullableWire(minWire(Schema.Finite, 0)),
});
