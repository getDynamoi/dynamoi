// @generated from shared public contracts. Do not edit.
import { strictStruct, mutableArray } from "../wire-collections.js";
import {
	enumWire,
	WireUuid,
	maxWire,
	minWire,
	optionalWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";
import { ToolFormatSchema } from "../account/mcp.js";
import { LocationTargetSchema, IsoCalendarDateSchema } from "./submission.js";

const DynamoiGetCampaignReadinessInputSchema = strictStruct({
	adCopy: optionalWire(maxWire(trimWire(Schema.String), 500)),
	artistId: formatWire(Schema.String, WireUuid),
	budgetAmount: optionalWire(
		Schema.Finite.check(Schema.isFinite()).check(Schema.isGreaterThan(0)),
	),
	budgetType: optionalWire(enumWire(["DAILY", "TOTAL"])),
	campaignType: enumWire(["SMART_CAMPAIGN"]),
	contentType: optionalWire(enumWire(["TRACK", "ALBUM", "PLAYLIST", "VIDEO"])),
	endDate: optionalWire(
		IsoCalendarDateSchema.annotate({ description: "Last day ads run" }),
	),
	format: optionalWire(ToolFormatSchema),
	locationTargets: optionalWire(mutableArray(LocationTargetSchema)),
	mediaAssetIds: optionalWire(
		mutableArray(formatWire(Schema.String, WireUuid)),
	),
	spotifyUrl: optionalWire(maxWire(minWire(trimWire(Schema.String), 1), 500)),
	useAiGeneratedCopy: optionalWire(Schema.Boolean),
});

export const CAMPAIGN_READINESS_MCP = {
	definition: {
		description:
			'Use this when a musician wants to promote a new single or release with ads ("promote my new single", "run ads for my song"): it checks whether a Smart Campaign is ready before launching the campaign. This validates readiness and targeting without creating a campaign. Complete budget inputs also return the shared, nonbinding campaign funding preview with known or unavailable credit coverage, card upper bounds and expiry timing. A preview never authorizes a charge. Funding uses credit first, then prepaid funds, then the saved card, subject to the launch guards. Do not use this to create or mutate campaigns.',
		destructiveHint: false,
		name: "dynamoi_get_campaign_readiness",
		openWorldHint: true,
		readOnlyHint: true,
		schema: DynamoiGetCampaignReadinessInputSchema,
		title: "Check whether a campaign is ready",
		profiles: { full: "advertised", directory: "advertised" },
	},
	scopes: ["dynamoi:read"],
	directoryReason:
		"Existing nonbinding readiness and funding preview read; never reserves funds or launches.",
} as const;
