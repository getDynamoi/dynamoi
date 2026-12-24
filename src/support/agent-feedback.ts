// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import {
	enumWire,
	maxWire,
	minWire,
	optionalWire,
	trimWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

/** @public Published npm API of `@dynamoi/mcp/support/agent-feedback`; external consumers may import it. */
export const AGENT_FEEDBACK_KINDS = [
	"tool_problem",
	"confusing_result",
	"missing_feature",
	"docs_or_instructions",
	"praise",
	"other",
] as const;

/** @public Published npm API of `@dynamoi/mcp/support/agent-feedback`; external consumers may import it. */
export const AGENT_FEEDBACK_SEVERITIES = ["low", "medium", "high"] as const;

/** @public Published npm API of `@dynamoi/mcp/support/agent-feedback`; external consumers may import it. */
export const DynamoiSendFeedbackInputSchema = strictStruct({
	clientContext: optionalWire(maxWire(trimWire(Schema.String), 120)),
	kind: enumWire(AGENT_FEEDBACK_KINDS),
	severity: optionalWire(enumWire(AGENT_FEEDBACK_SEVERITIES)),
	summary: maxWire(minWire(trimWire(Schema.String), 3), 500),
	toolName: optionalWire(
		Schema.String.check(
			Schema.isPattern(/^[a-z][a-z0-9_]{0,63}$/, {
				toJsonSchema: () => ({ pattern: /^[a-z][a-z0-9_]{0,63}$/.source }),
			}),
		),
	),
	wish: optionalWire(maxWire(trimWire(Schema.String), 500)),
});

export const AGENT_FEEDBACK_CONTRACT = {
	capabilityId: "agent_feedback",
	kind: "command",
	version: 1,
	mcp: {
		definition: {
			description:
				"Use this to tell Dynamoi when a tool failed, confused you, or lacked something you needed. It is stored with the user's account. Describe the problem generically and leave out names, emails, links and IDs.",
			destructiveHint: false,
			idempotentHint: false,
			name: "dynamoi_send_feedback",
			openWorldHint: false,
			readOnlyHint: false,
			title: "Send product feedback",
			profiles: { directory: "advertised", full: "advertised" },
			schema: DynamoiSendFeedbackInputSchema,
		},
		directoryReason:
			"Short product feedback from the agent, stored with the user's account (deleted with it, kept 90 days); changes no provider, campaign or account settings.",
		scopes: ["dynamoi:read"],
	},
} as const;
