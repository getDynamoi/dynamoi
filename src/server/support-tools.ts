import { AGENT_FEEDBACK_CONTRACT } from "../support/agent-feedback.js";
import {
	ContactSupportOutputEnvelopeSchema,
	SendFeedbackOutputEnvelopeSchema,
} from "./output-schemas.js";
import { SUPPORT_REQUEST_CONTRACT } from "../support/request.js";
export const DYNAMOI_SUPPORT_CATEGORIES =
	SUPPORT_REQUEST_CONTRACT.mcp.definition.schema.fields.category.literals;
export const DynamoiContactSupportInputSchema =
	SUPPORT_REQUEST_CONTRACT.mcp.definition.schema;
export const DynamoiSendFeedbackInputSchema =
	AGENT_FEEDBACK_CONTRACT.mcp.definition.schema;
export type DynamoiContactSupportInput =
	(typeof DynamoiContactSupportInputSchema)["Type"];
export type DynamoiSendFeedbackInput =
	(typeof DynamoiSendFeedbackInputSchema)["Type"];
export const SUPPORT_TOOL_DEFINITIONS = [
	{
		...SUPPORT_REQUEST_CONTRACT.mcp.definition,
		outputSchema: ContactSupportOutputEnvelopeSchema,
	},
	{
		...AGENT_FEEDBACK_CONTRACT.mcp.definition,
		outputSchema: SendFeedbackOutputEnvelopeSchema,
	},
] as const;
