import {
	enumWire,
	WireIsoDateTime,
	WireUuid,
	optionalWire,
	strictWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const DynamoiSmartCampaignAdCopyInputSchema = strictWire(
	Schema.Struct({
		artistId: formatWire(Schema.String, WireUuid),
		campaignId: formatWire(Schema.String, WireUuid),
		save: optionalWire(
			strictWire(
				Schema.Struct({
					adCopy: Schema.String,
					expectedUpdatedAt: formatWire(Schema.String, WireIsoDateTime()),
					mode: enumWire(["assisted", "preserve"]),
				}),
			),
		),
	}),
);

export const SMART_AD_COPY_MCP = {
	definition: {
		description:
			"Read ad copy for a Smart Campaign creation draft, or save copy by providing save with the revision read. Editor access required. Refuses submitted campaigns. Never launches, submits or publishes.",
		destructiveHint: true,
		name: "dynamoi_smart_campaign_ad_copy",
		openWorldHint: false,
		readOnlyHint: false,
		schema: DynamoiSmartCampaignAdCopyInputSchema,
		profiles: { full: "advertised", directory: "advertised" },
		title: "Smart Campaign Ad Copy",
	},
	scopes: ["dynamoi:read", "dynamoi:campaign.write"],
	directoryReason:
		"Existing reviewed draft ad-copy tool; never launches or funds a campaign.",
} as const;
