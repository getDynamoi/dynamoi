// @generated from shared public contracts. Do not edit.
/** Public campaign policy shared by standalone adapters and backend owners. @public Published by the standalone SDK. */
export const CAMPAIGN_CREATIVE_SELECTION_LIMIT = 10;
/** @public Published npm API of `@dynamoi/mcp/campaign-limits`; external consumers may import it. */
export const CAMPAIGN_CREATIVE_TOTAL_SELECTION_LIMIT =
	3 * CAMPAIGN_CREATIVE_SELECTION_LIMIT;
/** @public Published by the standalone SDK. */
export const MIN_CAMPAIGN_DAYS = 5;
/** @public Published npm API of `@dynamoi/mcp/campaign-limits`; external consumers may import it. */
export const MAX_SOURCE_AUDIO_MIB = 250;
/** @public Published by the standalone SDK. */
export const MAX_SOURCE_AUDIO_BYTES = MAX_SOURCE_AUDIO_MIB * 1024 * 1024;

const MIN_DAILY_CAMPAIGN_BUDGET_USD = 10;
export const USD_BUDGET_MINIMUMS = {
	smartCampaign: {
		dailyUsd: MIN_DAILY_CAMPAIGN_BUDGET_USD,
		totalUsd: MIN_DAILY_CAMPAIGN_BUDGET_USD * MIN_CAMPAIGN_DAYS,
	},
	youtube: { dailyUsd: MIN_DAILY_CAMPAIGN_BUDGET_USD, totalUsd: 75 },
} as const;

export const CAMPAIGN_LIMITS = {
	CAMPAIGN_CREATIVE_SELECTION_LIMIT,
	CAMPAIGN_CREATIVE_TOTAL_SELECTION_LIMIT,
	MIN_CAMPAIGN_DAYS,
	MAX_SOURCE_AUDIO_MIB,
	MAX_SOURCE_AUDIO_BYTES,
	USD_BUDGET_MINIMUMS,
} as const;
