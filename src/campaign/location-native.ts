// @generated from shared public contracts. Do not edit.
import { mutableArray } from "../wire-collections.js";
import {
	enumWire,
	WireIsoDateTime,
	WireUuid,
	lengthWire,
	minWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

/** @public Published by the standalone SDK. */
export const MobileSmartCampaignUuidSchema = WireUuid;

/** @public Published by the standalone SDK. */
export const MobileSmartCampaignRevisionSchema = WireIsoDateTime();

const MobileSmartCampaignCountrySchema = Schema.Struct({
	code: lengthWire(Schema.String, 2),
	name: minWire(Schema.String, 1),
});

/** @public Published by the standalone SDK. */
export const MobileSmartCampaignLocationDraftSchema = Schema.Struct({
	countries: mutableArray(MobileSmartCampaignCountrySchema),
	mode: enumWire(["WORLDWIDE", "INCLUDE"]),
});

export const MobileSmartCampaignLocationResponseSchema = Schema.Struct({
	activeStep: Schema.Literal("location"),
	availableCountries: mutableArray(MobileSmartCampaignCountrySchema),
	campaignId: MobileSmartCampaignUuidSchema,
	location: MobileSmartCampaignLocationDraftSchema,
	recommendedCountries: mutableArray(MobileSmartCampaignCountrySchema),
	updatedAt: MobileSmartCampaignRevisionSchema,
});
