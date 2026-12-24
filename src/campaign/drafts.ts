// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import {
	nullableWire,
	enumWire,
	WireIsoDateTime,
	WireUuid,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const MobileCampaignDraftSchema = Schema.Struct({
	activeStep: nullableWire(Schema.String),
	campaignId: WireUuid,
	campaignType: enumWire(["SMART_CAMPAIGN", "YOUTUBE"]),
	playLinkId: nullableWire(Schema.String),
	title: nullableWire(Schema.String),
	updatedAt: WireIsoDateTime(),
});

export const CAMPAIGN_DRAFTS_CONTRACT = {
	capabilityId: "campaign_draft_listing",
	kind: "query",
	mcp: {
		definition: {
			description:
				"Find an artist’s unfinished Smart Campaigns and see where each draft stopped. Returns campaignId, campaignType, title, activeStep, playLinkId and updatedAt for each recoverable draft. Use these campaignIds with dynamoi_smart_campaign_ad_copy or the campaign creation tools to inspect and resume setup. Created campaigns are excluded; use dynamoi_list_campaigns for those.",
			destructiveHint: false,
			name: "dynamoi_list_campaign_drafts",
			openWorldHint: false,
			profiles: { directory: "advertised", full: "advertised" },
			readOnlyHint: true,
			schema: strictStruct({ artistId: WireUuid }),
			title: "Find a saved campaign draft",
		},
		directoryReason:
			"Read-only discovery of authorized in-progress Dynamoi campaign drafts.",
		scopes: ["dynamoi:read"],
	},
	version: 1,
} as const;
