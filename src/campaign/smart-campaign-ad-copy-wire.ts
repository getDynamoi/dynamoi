// @generated from shared public contracts. Do not edit.
import { PositiveInteger } from "../integer-wire.js";
import {
	enumWire,
	nullableWire,
	WireIsoDateTime,
	WireUuid,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

/** @public Published by the standalone SDK. */
export const MobileSmartCampaignAdCopyModeSchema = enumWire([
	"assisted",
	"preserve",
]);

/** @public Published by the standalone SDK. */
export const MobileSmartCampaignAdCopyDraftSchema = Schema.Struct({
	adCopy: Schema.String,
	mode: MobileSmartCampaignAdCopyModeSchema,
});

/** @public Published by the standalone SDK. */
export const MobileSmartCampaignUuidSchema = WireUuid;

/** @public Published by the standalone SDK. */
export const MobileSmartCampaignRevisionSchema = WireIsoDateTime();

export const MobileSmartCampaignAdCopyResponseSchema = Schema.Struct({
	activeStep: Schema.Literal("adCopy"),
	adCopy: nullableWire(MobileSmartCampaignAdCopyDraftSchema),
	campaignId: MobileSmartCampaignUuidSchema,
	minimumPreservedAdCopyCharacters: PositiveInteger,
	updatedAt: MobileSmartCampaignRevisionSchema,
});
