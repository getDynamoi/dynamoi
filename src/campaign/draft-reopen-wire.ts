// @generated from shared public contracts. Do not edit.
import { nullableWire } from "../wire-schema.js";
import * as Schema from "effect/Schema";
import { MobileCampaignDraftSchema } from "./drafts.js";
import { MobileSmartCampaignAdCopyResponseSchema } from "./smart-campaign-ad-copy-wire.js";
import { MobileSmartCampaignBudgetResponseSchema } from "./smart-campaign-budget-wire.js";
import { MobileSmartCampaignCreativeResponseSchema } from "./smart-campaign-creative-wire.js";
import { MobileSmartCampaignLocationResponseSchema } from "./location-native.js";
import { MobileYouTubeCampaignSetupResponseSchema } from "./youtube-wire.js";

const DraftYouTubeSetupResponseSchema: Schema.Struct<
	Record<string, Schema.Codec<unknown, unknown>>
> = MobileYouTubeCampaignSetupResponseSchema;

export const MobileCampaignDraftResponseSchema = Schema.Struct({
	adCopy: nullableWire(MobileSmartCampaignAdCopyResponseSchema),
	budget: nullableWire(MobileSmartCampaignBudgetResponseSchema),
	creative: nullableWire(MobileSmartCampaignCreativeResponseSchema),
	draft: MobileCampaignDraftSchema,
	location: nullableWire(MobileSmartCampaignLocationResponseSchema),
	youtube: nullableWire(DraftYouTubeSetupResponseSchema),
});
