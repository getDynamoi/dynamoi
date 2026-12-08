import {
	enumWire,
	WireIsoDateTime,
	WireUuid,
	lengthWire,
	minWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const MobileSmartCampaignUuidSchema = WireUuid;

export const MobileSmartCampaignRevisionSchema = WireIsoDateTime();

const MobileSmartCampaignCountrySchema = Schema.Struct({
	code: lengthWire(Schema.String, 2),
	name: minWire(Schema.String, 1),
});

export const MobileSmartCampaignLocationDraftSchema = Schema.Struct({
	countries: Schema.mutable(Schema.Array(MobileSmartCampaignCountrySchema)),
	mode: enumWire(["WORLDWIDE", "INCLUDE"]),
});

export const MobileSmartCampaignLocationResponseSchema = Schema.Struct({
	activeStep: Schema.Literal("location"),
	availableCountries: Schema.mutable(
		Schema.Array(MobileSmartCampaignCountrySchema),
	),
	campaignId: MobileSmartCampaignUuidSchema,
	location: MobileSmartCampaignLocationDraftSchema,
	recommendedCountries: Schema.mutable(
		Schema.Array(MobileSmartCampaignCountrySchema),
	),
	updatedAt: MobileSmartCampaignRevisionSchema,
});
