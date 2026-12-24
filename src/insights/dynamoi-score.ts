// @generated from shared public contracts. Do not edit.
import { Schema } from "effect";
import { IsoCalendarDateSchema } from "../shared-schemas.js";

/**
 * Dashboard `GET /api/dashboard/artists/:artistId/dynamoi-score/v1`: the artist's Dynamoi Score, the
 * number the weekly email and the public artist page show, computed from the same stored readings.
 * The dashboard's audit page and the first-run Overview show it in place of the growth audit's own
 * score (Trevor, 2026-12-08: one score everywhere; dashboard first, 2026-12-09).
 *
 * The server sends literals and numbers only. The words live in one client copy place.
 */

const Day = Schema.String.check(Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/u));
/** Score points, to one decimal. */
const Points = Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)).check(
	Schema.isLessThanOrEqualTo(100),
);

/**
 * Bands of the score at 20, 40, 60 and 80.
 * @public Published npm API of `@dynamoi/mcp/insights/dynamoi-score`; external consumers may import it.
 */
export const DynamoiScoreStageSchema = Schema.Literals([
	"Spark",
	"Foundation",
	"Momentum",
	"Growth-ready",
	"Established",
]);
/** @public Published by the standalone SDK. */
export type DynamoiScoreStage = typeof DynamoiScoreStageSchema.Type;

/**
 * The four levers the score's eight parts belong to.
 * @public Published npm API of `@dynamoi/mcp/insights/dynamoi-score`; external consumers may import it.
 */
export const DynamoiScoreLeverSchema = Schema.Literals([
	"audience-demand",
	"momentum",
	"discovery-footprint",
	"market-credibility",
]);
/** @public Published by the standalone SDK. */
export type DynamoiScoreLever = typeof DynamoiScoreLeverSchema.Type;

/**
 * One lever: what its parts add to the score and what they could add given the readings there were
 * (`maxPoints` 0: none of its parts has a reading). The levers' points add up to the score.
 * @public Published npm API of `@dynamoi/mcp/insights/dynamoi-score`; external consumers may import it.
 */
export const DynamoiScoreLeverPointsSchema = Schema.Struct({
	id: DynamoiScoreLeverSchema,
	points: Points,
	maxPoints: Points,
});

/**
 * Most each lever can add when every part has a reading, for the audit before a score exists.
 * @public Published npm API of `@dynamoi/mcp/insights/dynamoi-score`; external consumers may import it.
 */
export const DynamoiScoreLeverMaximumSchema = Schema.Struct({
	id: DynamoiScoreLeverSchema,
	maxPoints: Points,
});

const scoreFields = {
	Scored: {
		score: Points,
		stage: DynamoiScoreStageSchema,
		/** Points to the next stage, to one decimal; null at the top. */
		pointsToNextStage: Schema.NullOr(Points),
		/** In lever order: audience demand, momentum, discovery footprint, market credibility. */
		levers: Schema.Array(DynamoiScoreLeverPointsSchema),
		/** The lever of the weakest observed part: the biggest opening. */
		opening: Schema.NullOr(DynamoiScoreLeverSchema),
		/** The day the score is computed for. */
		asOf: Day,
		leverMaxima: Schema.Array(DynamoiScoreLeverMaximumSchema),
	},
	/**
	 * No score yet: it needs a current listener count and 28 days of listener growth.
	 * `firstScoreOn`: the first day one can exist (four weekly readings from the first), when still ahead;
	 * null when there is no reading yet, or when the score waits on fresh readings rather than a date.
	 */
	Pending: {
		reason: Schema.Literals([
			"needs_listener_count",
			"needs_growth_history",
			"needs_both",
		]),
		firstScoreOn: Schema.NullOr(Day),
		leverMaxima: Schema.Array(DynamoiScoreLeverMaximumSchema),
	},
};
/** @public Published by the standalone SDK. */
export const DynamoiScoreSchema = Schema.TaggedUnion(scoreFields);
/** @public Published by the standalone SDK. */
export const McpDynamoiScoreSchema = Schema.TaggedUnion({
	Scored: {
		...scoreFields.Scored,
		reconstructed: Schema.optionalKey(Schema.Boolean),
	},
	Pending: {
		...scoreFields.Pending,
		asOf: Schema.optionalKey(Day),
		reconstructed: Schema.optionalKey(Schema.Boolean),
	},
});
export type DynamoiScore = typeof DynamoiScoreSchema.Type;

/** @public Published by the standalone SDK. */
export const DynamoiScoreArtistSchema = Schema.Struct({
	artistId: Schema.String.check(Schema.isMinLength(1)),
});
/** @public Published by the standalone SDK. */
export const DynamoiScoreInputSchema = Schema.Struct({
	...DynamoiScoreArtistSchema.fields,
	asOf: Schema.optionalKey(IsoCalendarDateSchema),
});
export const DYNAMOI_SCORE_MCP = {
	definition: {
		name: "dynamoi_get_dynamoi_score",
		title: "Explain my Dynamoi Score",
		description:
			"Explain the artist’s Dynamoi Score, stage, contributing factors or reason for a pending reading. Defaults to today in UTC. To compare dates, call once per day with asOf (YYYY-MM-DD). Past scores use the current formula and retained readings. Compare lever coverage because unavailable inputs can change the score. Preserve Pending and unavailable states; never substitute the separate Growth Audit score.",
		schema: DynamoiScoreInputSchema,
		profiles: { full: "advertised", directory: "excluded" },
		readOnlyHint: true,
		destructiveHint: false,
		openWorldHint: false,
	},
	directoryReason:
		"Directory clients request the same score through artist analytics.",
	scopes: ["dynamoi:read"],
} as const;
