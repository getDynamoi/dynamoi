import {
	enumWire,
	WireUuid,
	maxWire,
	minWire,
	optionalWire,
	strictWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const DYNAMOI_SUPPORT_CATEGORIES = [
	"sign_in",
	"tool_error",
	"billing",
	"campaign",
	"distribution",
	"smart_links",
	"feedback",
	"other",
] as const;

export const DynamoiContactSupportInputSchema = strictWire(
	Schema.Struct({
		category: enumWire(DYNAMOI_SUPPORT_CATEGORIES),
		requestId: optionalWire(formatWire(Schema.String, WireUuid)).annotate({
			description:
				"Reuse this ID when retrying the same request; use a new ID for a new request.",
		}),
		errorMessage: optionalWire(maxWire(trimWire(Schema.String), 1000)),
		failedTool: optionalWire(
			Schema.String.check(
				Schema.isPattern(/^[a-z][a-z0-9_]{0,63}$/, {
					toJsonSchema: () => ({ pattern: /^[a-z][a-z0-9_]{0,63}$/.source }),
				}),
			),
		),
		message: maxWire(minWire(trimWire(Schema.String), 10), 4000),
		subject: maxWire(minWire(trimWire(Schema.String), 3), 150),
	}),
);

export const ContactSupportDataSchema = strictWire(
	Schema.Struct({
		kind: Schema.Literal("support_request"),
		reference: minWire(Schema.String, 1),
		replyChannel: Schema.Literal("account_email"),
		status: Schema.Literal("received"),
	}),
);

export const SUPPORT_REQUEST_CONTRACT = {
	capabilityId: "agent_support",
	kind: "command",
	version: 1,
	mcp: {
		definition: {
			description:
				"Use this when the user wants to report a problem with Dynamoi (a tool error, sign-in or permission problem, wrong data, a billing, campaign or distribution question) or send Dynamoi feedback. Show the user the subject and message and get their OK before sending. Dynamoi attaches the signed-in account and this agent's identity, and support replies by email to the account address. Never include passwords, tokens, API keys or card numbers. Sending changes no campaign, billing or account data.",
			destructiveHint: true,
			idempotentHint: false,
			name: "dynamoi_contact_support",
			openWorldHint: false,
			readOnlyHint: false,
			title: "Contact Dynamoi Support",
			profiles: { directory: "advertised", full: "advertised" },
			schema: DynamoiContactSupportInputSchema,
		},
		directoryReason:
			"Authenticated customer support request; no provider or campaign write.",
		scopes: ["dynamoi:read"],
	},
	mobile: { responseSchema: ContactSupportDataSchema },
} as const;
