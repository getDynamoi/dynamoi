import { createOutputEnvelopeSchema } from "./output-schemas.js";
import {
	SMART_CAMPAIGN_CREATIVE_TOOL_DEFINITION as definition,
	SmartCampaignCreativeOutputSchema,
} from "../campaign/creative-agent-wire.js";
export {
	CreativeGenerationSchema,
	CreativeSelectionSchema,
	SmartCampaignCreativeInputSchema,
	SmartCampaignCreativeOutputSchema,
	SourceAudioImportSchema,
	SourceAudioUploadCompleteSchema,
	SourceAudioUploadSchema,
	SourceAudioUploadStatusSchema,
} from "../campaign/creative-agent-wire.js";
export const SMART_CAMPAIGN_CREATIVE_TOOL_DEFINITION = {
	...definition,
	outputSchema: createOutputEnvelopeSchema(SmartCampaignCreativeOutputSchema),
};
