// @generated from shared public contracts. Do not edit.
import { mutableArray } from "../wire-collections.js";
import {
	nullableWire,
	WireUuid,
	coercedWireNumber,
	defaultWire,
	extendWire,
	maxWire,
	minWire,
	strictWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

/** @public Published by the standalone SDK. */
export const CampaignManagementQuerySchema = Schema.Struct({
	limit: defaultWire(
		maxWire(
			minWire(coercedWireNumber(Schema.Finite).check(Schema.isInt()), 1),
			100,
		),
		20,
	),
	offset: defaultWire(
		maxWire(
			minWire(coercedWireNumber(Schema.Finite).check(Schema.isInt()), 0),
			100000,
		),
		0,
	),
});

/** @public Published npm API of `@dynamoi/mcp/campaign/management-read`; external consumers may import it. */
export const CampaignManagementInputSchema = strictWire(
	extendWire(CampaignManagementQuerySchema, { artistId: WireUuid }),
);

/** @public Published by the standalone SDK. */
export const CampaignManagementRowSchema = Schema.Struct({
	id: Schema.String,
	name: Schema.String,
	campaignType: Schema.String,
	status: Schema.String,
	canonicalStatus: Schema.String,
	platform: Schema.String,
	createdAt: Schema.String,
	startDate: Schema.String,
	endDate: nullableWire(Schema.String),
	isShopCampaign: Schema.Boolean,
	strategy: nullableWire(Schema.String),
	optimizeForOrganicViews: nullableWire(Schema.Boolean),
	optimizeForSubscribers: nullableWire(Schema.Boolean),
	locationTargets: mutableArray(
		Schema.Struct({ code: Schema.String, name: Schema.String }),
	),
});

/** @public Published by the standalone SDK. */
export const CampaignManagementResponseSchema = Schema.Struct({
	campaigns: mutableArray(CampaignManagementRowSchema),
	nextOffset: nullableWire(Schema.Finite.check(Schema.isInt())),
	totalCount: Schema.Finite.check(Schema.isInt()),
});

export const CAMPAIGN_MANAGEMENT_READ_CONTRACT = {
	capabilityId: "campaign_management_rows",
	kind: "query",
	version: 1,
	mcp: {
		definition: {
			name: "dynamoi_get_campaign_management",
			title: "Compare ad targeting and status",
			description:
				"Compare targeting and delivery settings across an artist’s campaigns, one page at a time. Includes lifecycle, targeting and optimization settings; use campaign detail/settings for budgets and funding review.",
			schema: CampaignManagementInputSchema,
			profiles: { full: "advertised", directory: "advertised" },
			readOnlyHint: true,
			destructiveHint: false,
			openWorldHint: false,
		},
		scopes: ["dynamoi:read"],
		directoryReason:
			"Authenticated artist-scoped read of the existing management projection.",
	},
	mobile: { responseSchema: CampaignManagementResponseSchema },
} as const;
