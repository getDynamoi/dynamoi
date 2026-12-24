// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import { enumWire, defaultWire, WireUuid } from "../wire-schema.js";
import * as Schema from "effect/Schema";

const profiles = { directory: "advertised", full: "advertised" } as const;

/** @public Published by the standalone SDK. */
export const ReferralCommissionFilterSchema = enumWire([
	"all",
	"available",
	"pending",
	"paid",
	"void",
]);

/** @public Published by the standalone SDK. */
export const REFERRAL_MAX_PAGE = 100000;

/** @public Published by the standalone SDK. */
export const filter = defaultWire(ReferralCommissionFilterSchema, "all");

/** @public Published by the standalone SDK. */
export const page = Schema.Int.check(
	Schema.isGreaterThanOrEqualTo(1),
	Schema.isLessThanOrEqualTo(REFERRAL_MAX_PAGE),
);

/** @public Published by the standalone SDK. */
export const pageSize = Schema.Int.check(
	Schema.isGreaterThanOrEqualTo(10),
	Schema.isLessThanOrEqualTo(100),
);

/** @public Published by the standalone SDK. */
export const code = strictStruct({ code: Schema.String });

export const REFERRALS_READ_CONTRACT = {
	capabilityId: "referrals",
	kind: "query",
	version: 1,
	mcp: {
		definition: {
			name: "dynamoi_get_referrals",
			title: "Check my referrals",
			description:
				"Read the authenticated caller's referral dashboard after artist access, without cookie attribution or commission refresh. USD cents and observed states: PENDING is not yet available; AVAILABLE is eligible, not payout approval; WITHDRAWAL_PENDING is awaiting payout; PAID is paid. Never describe pending or available amounts as approved or paid.",
			schema: strictStruct({
				artistId: WireUuid,
				filter,
				page: defaultWire(page, 1),
				pageSize: defaultWire(pageSize, 25),
			}),
			profiles,
			readOnlyHint: true,
			destructiveHint: false,
			openWorldHint: false,
		},
		scopes: ["dynamoi:read"],
		directoryReason: "Existing self-scoped referral summary.",
	},
} as const;

export const REFERRALS_CLAIM_CONTRACT = {
	capabilityId: "referrals",
	kind: "command",
	version: 1,
	mcp: {
		definition: {
			name: "dynamoi_claim_referral_code",
			title: "Reserve a referral code",
			description: "Reserve or change your own referral code.",
			schema: code,
			profiles,
			readOnlyHint: false,
			destructiveHint: true,
			openWorldHint: false,
		},
		scopes: ["dynamoi:read", "dynamoi:platform.write"],
		directoryReason: "Existing self-scoped code reservation.",
	},
} as const;
