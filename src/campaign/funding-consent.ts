// @generated from shared public contracts. Do not edit.
/** @public Shared with the standalone SDK projection. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_V7_VERSION =
	"managed-ads-prospective-daily-v7";

/** @public Published npm API of `@dynamoi/mcp/campaign/funding-consent`; external consumers may import it. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_V7_COPY =
	"Charge my default payment method daily for this campaign's budget, after my available credits, until I pause or end it.";

/** @public Shared with the standalone SDK projection. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_V7_COPY_HASH =
	"f49b33a4f7e8aa3cc814d5057d03e97eaa0c35a9f3f2bc0315dbd031efa0f356";

/** @public Shared with the standalone SDK projection. */
export const TOTAL_BUDGET_FUNDING_CONSENT_V3_VERSION =
	"managed-ads-total-daily-v3";

/** @public Published npm API of `@dynamoi/mcp/campaign/funding-consent`; external consumers may import it. */
export const TOTAL_BUDGET_FUNDING_CONSENT_V3_COPY =
	"Charge my default payment method daily for this campaign, after my available credits, up to my total budget.";

/** @public Shared with the standalone SDK projection. */
export const TOTAL_BUDGET_FUNDING_CONSENT_V3_COPY_HASH =
	"8bece5f58e0c94b04b35ac1a98f0e8a142ed968bbe34dcc0d51fe52e2c0d75bd";

/** @public Shared with the standalone SDK projection. */
export const ROLLING_DAILY_FUNDING_CONSENT_VERSION =
	"managed-ads-prospective-daily-v9";

/** @public Shared with the standalone SDK projection. */
export const ROLLING_DAILY_FUNDING_CONSENT_COPY_HASH =
	"785045bef5e8e646b381ef5b61278c3e2f7269da9c8f45f0b880276b8bfe74e1";

/** @public Shared with the standalone SDK projection. */
export const ROLLING_DAILY_FUNDING_CONSENT_COPY =
	"Use my Campaign Credits first, then my Prepaid Ad Balance, then charge my default payment method to fund one day upfront. Renew every 24 hours from this campaign's start, up to its daily budget, until I pause or end it. Any minimum-charge excess and reconciled unused funds stay available.";

/** @public Shared with the standalone SDK projection. */
export const UPFRONT_TOTAL_FUNDING_CONSENT_VERSION =
	"managed-ads-upfront-total-v1";

/** @public Sole record of a pricing/currency/consent fact; deleting it needs an owner decision, not dead-code cleanup. */
export const UPFRONT_TOTAL_FUNDING_CONSENT_COPY =
	"Use my Campaign Credits first, then my Prepaid Ad Balance, then charge my default payment method to fund this campaign's full total budget upfront. Any minimum-charge excess and reconciled unused funds stay available.";

/** @public Sole record of a pricing/currency/consent fact; deleting it needs an owner decision, not dead-code cleanup. */
export const UPFRONT_TOTAL_FUNDING_CONSENT_COPY_HASH =
	"ec20d93a8f8c4ce5633e9b18743b3d653af0c6bf7d00ec90854bb0767314f503";

const currentDailyFundingTerms = {
	version: ROLLING_DAILY_FUNDING_CONSENT_VERSION,
	copy: ROLLING_DAILY_FUNDING_CONSENT_COPY,
	copyHash: ROLLING_DAILY_FUNDING_CONSENT_COPY_HASH,
} as const;

const currentTotalFundingTerms = {
	version: UPFRONT_TOTAL_FUNDING_CONSENT_VERSION,
	copy: UPFRONT_TOTAL_FUNDING_CONSENT_COPY,
	copyHash: UPFRONT_TOTAL_FUNDING_CONSENT_COPY_HASH,
} as const;

export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_VERSION =
	currentDailyFundingTerms.version;

/** @public Published npm API of `@dynamoi/mcp/campaign/funding-consent`; external consumers may import it. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_COPY =
	currentDailyFundingTerms.copy;

export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_COPY_HASH =
	currentDailyFundingTerms.copyHash;

export const TOTAL_BUDGET_FUNDING_CONSENT_VERSION =
	currentTotalFundingTerms.version;

/** @public Published npm API of `@dynamoi/mcp/campaign/funding-consent`; external consumers may import it. */
export const TOTAL_BUDGET_FUNDING_CONSENT_COPY = currentTotalFundingTerms.copy;

export const TOTAL_BUDGET_FUNDING_CONSENT_COPY_HASH =
	currentTotalFundingTerms.copyHash;
