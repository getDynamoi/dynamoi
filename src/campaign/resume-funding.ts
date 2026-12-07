import {
	enumWire,
	WireUuid,
	optionalWire,
	strictWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const CAMPAIGN_RESUME_FUNDING_CONTRACT = {
	capabilityId: "campaign_resume_funding",
	kind: "query",
	mcp: {
		definition: {
			description:
				"Read the existing campaign's resume funding breakdown: campaign budget, funded-window coverage, usable credits, immediate charge, payment method, and refusal. Amounts carry their commercial currency and minor-unit exponent. This read never reserves funds, authorizes collection or resumes delivery. A refusal is not a zero-charge approval. Use dynamoi_update_campaign to resume only when the user requests it.",
			destructiveHint: false,
			name: "dynamoi_get_resume_funding",
			openWorldHint: true,
			readOnlyHint: true,
			title: "Get Resume Funding",
			profiles: { directory: "excluded", full: "advertised" },
			schema: strictWire(
				Schema.Struct({
					campaignId: formatWire(Schema.String, WireUuid),
					format: optionalWire(enumWire(["json", "summary"])),
				}),
			),
		},
		directoryReason:
			"Funding previews remain outside the reviewed directory profile.",
		scopes: ["dynamoi:read", "dynamoi:billing.read"],
	},
	version: 1,
} as const;
