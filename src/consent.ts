import {
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_V7_VERSION,
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_V7_COPY_HASH,
	TOTAL_BUDGET_FUNDING_CONSENT_V3_VERSION,
	TOTAL_BUDGET_FUNDING_CONSENT_V3_COPY_HASH,
	ROLLING_DAILY_FUNDING_CONSENT_VERSION,
	ROLLING_DAILY_FUNDING_CONSENT_COPY_HASH,
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_VERSION,
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_COPY_HASH,
	TOTAL_BUDGET_FUNDING_CONSENT_VERSION,
	TOTAL_BUDGET_FUNDING_CONSENT_COPY_HASH,
} from "./campaign/funding-consent.js";
/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export {
	TOTAL_BUDGET_FUNDING_CONSENT_V3_VERSION,
	TOTAL_BUDGET_FUNDING_CONSENT_V3_COPY_HASH,
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_VERSION,
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_COPY,
	PROSPECTIVE_BUDGET_FUNDING_CONSENT_COPY_HASH,
	TOTAL_BUDGET_FUNDING_CONSENT_VERSION,
	TOTAL_BUDGET_FUNDING_CONSENT_COPY,
	TOTAL_BUDGET_FUNDING_CONSENT_COPY_HASH,
} from "./campaign/funding-consent.js";

// Published receipt identifiers only. Wallet funding does not depend on these pairs.
/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_V5_VERSION =
	"managed-ads-prospective-daily-v5";
/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_V5_COPY =
	"Automatically charge my payment method for this campaign's daily budget, after credits and campaign funds: the rest of today and tomorrow now, then each day ahead, until I pause or end the campaign. Unused funds stay available.";
/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_V5_COPY_HASH =
	"14a318c6ef3defc44a13aa4813f0af9d3432db1c2910bada98581e762b35f9e2";

/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_V4_VERSION =
	"managed-ads-prospective-daily-v4";
/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_V4_COPY =
	"Automatically charge my payment method for this campaign's daily budget, after credits and campaign funds: the rest of today and tomorrow (Pacific time) now, then each day ahead, until I pause or end the campaign. Unused funds stay available.";
/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_V4_COPY_HASH =
	"e40485780d7b025c7a10bde969a25eecdcb0b4ebf1783251440e870fd8e10a60";

/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_V3_VERSION =
	"managed-ads-prospective-daily-v3";
/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_V3_COPY =
	"Authorize automatic card funding for this campaign's daily budget, after available credits and campaign funds. Fund the rest of today and all of tomorrow (Pacific time) now, then each following day up to one hour before it starts, until I pause or end the campaign. Unused funds become available after delivery is reconciled.";
/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_V3_COPY_HASH =
	"53647786746f962c91f5cad78d8bba531c478109041b2808a4a81efbe380abf1";

/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_V2_VERSION =
	"managed-ads-prospective-daily-v2";
/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_V2_COPY =
	"Authorize automatic card funding for this campaign's daily budget, after available credits and campaign funds. Fund the first approximately 24 hours now and each following 24-hour window up to one hour before it starts, until I pause or end the campaign. Unused funds become available after delivery is reconciled.";
/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_V2_COPY_HASH =
	"06bbd517d58f345a767be9aaeb59f4959d11c6db16e7d07cb889f3ce7950f805";

/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export function isCurrentTotalBudgetFundingConsent(input: {
	copyHash: string;
	copyVersion: string;
}): boolean {
	return (
		input.copyVersion === TOTAL_BUDGET_FUNDING_CONSENT_VERSION &&
		input.copyHash === TOTAL_BUDGET_FUNDING_CONSENT_COPY_HASH
	);
}

/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export function isCurrentProspectiveBudgetFundingConsent(input: {
	copyHash: string;
	copyVersion: string;
}): boolean {
	return (
		input.copyVersion === PROSPECTIVE_BUDGET_FUNDING_CONSENT_VERSION &&
		input.copyHash === PROSPECTIVE_BUDGET_FUNDING_CONSENT_COPY_HASH
	);
}

/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_V6_VERSION =
	"managed-ads-prospective-daily-v6";
/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_V6_COPY =
	"Charge my default payment method daily for this campaign's budget, until I pause or end it.";
/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export const PROSPECTIVE_BUDGET_FUNDING_CONSENT_V6_COPY_HASH =
	"b4c2d0b0eef5a3d54165c4225e9b316d473f07f8581b0715f803575fc815557b";

/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export const TOTAL_BUDGET_FUNDING_CONSENT_V2_VERSION =
	"managed-ads-total-daily-v2";
/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export const TOTAL_BUDGET_FUNDING_CONSENT_V2_COPY =
	"Charge my default payment method daily for this campaign, up to my total budget.";
/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export const TOTAL_BUDGET_FUNDING_CONSENT_V2_COPY_HASH =
	"e6afbb5d76383f9f336f4924caaf51022c686fa5b77bba4e2f480a1d5a118aed";

/** @public Published npm API of `@dynamoi/mcp/consent`; external consumers may import it. */
export function isRenewableProspectiveBudgetFundingConsent(input: {
	copyHash: string;
	copyVersion: string;
}): boolean {
	return (
		(input.copyVersion === PROSPECTIVE_BUDGET_FUNDING_CONSENT_V7_VERSION &&
			input.copyHash === PROSPECTIVE_BUDGET_FUNDING_CONSENT_V7_COPY_HASH) ||
		(input.copyVersion === ROLLING_DAILY_FUNDING_CONSENT_VERSION &&
			input.copyHash === ROLLING_DAILY_FUNDING_CONSENT_COPY_HASH) ||
		(input.copyVersion === TOTAL_BUDGET_FUNDING_CONSENT_V3_VERSION &&
			input.copyHash === TOTAL_BUDGET_FUNDING_CONSENT_V3_COPY_HASH) ||
		(input.copyVersion === TOTAL_BUDGET_FUNDING_CONSENT_V2_VERSION &&
			input.copyHash === TOTAL_BUDGET_FUNDING_CONSENT_V2_COPY_HASH) ||
		(input.copyVersion === PROSPECTIVE_BUDGET_FUNDING_CONSENT_V6_VERSION &&
			input.copyHash === PROSPECTIVE_BUDGET_FUNDING_CONSENT_V6_COPY_HASH) ||
		(input.copyVersion === PROSPECTIVE_BUDGET_FUNDING_CONSENT_V5_VERSION &&
			input.copyHash === PROSPECTIVE_BUDGET_FUNDING_CONSENT_V5_COPY_HASH) ||
		(input.copyVersion === PROSPECTIVE_BUDGET_FUNDING_CONSENT_V4_VERSION &&
			input.copyHash === PROSPECTIVE_BUDGET_FUNDING_CONSENT_V4_COPY_HASH) ||
		(input.copyVersion === PROSPECTIVE_BUDGET_FUNDING_CONSENT_V3_VERSION &&
			input.copyHash === PROSPECTIVE_BUDGET_FUNDING_CONSENT_V3_COPY_HASH) ||
		(input.copyVersion === PROSPECTIVE_BUDGET_FUNDING_CONSENT_V2_VERSION &&
			input.copyHash === PROSPECTIVE_BUDGET_FUNDING_CONSENT_V2_COPY_HASH)
	);
}
