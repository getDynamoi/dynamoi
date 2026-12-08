import {
	enumWire,
	nullableWire,
	WireIsoDateTime,
	WireUuid,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const MobileSmartCampaignAdCopyModeSchema = enumWire([
	"assisted",
	"preserve",
]);

export const MobileSmartCampaignAdCopyDraftSchema = Schema.Struct({
	adCopy: Schema.String,
	mode: MobileSmartCampaignAdCopyModeSchema,
});

export const MobileSmartCampaignUuidSchema = WireUuid;

export const MobileSmartCampaignRevisionSchema = WireIsoDateTime();

export const MobileSmartCampaignAdCopyResponseSchema = Schema.Struct({
	activeStep: Schema.Literal("adCopy"),
	adCopy: nullableWire(MobileSmartCampaignAdCopyDraftSchema),
	campaignId: MobileSmartCampaignUuidSchema,
	minimumPreservedAdCopyCharacters: Schema.Finite.check(Schema.isInt()).check(
		Schema.isGreaterThan(0),
	),
	updatedAt: MobileSmartCampaignRevisionSchema,
});
