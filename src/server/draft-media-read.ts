import * as Schema from "effect/Schema";
import { createOutputEnvelopeSchema } from "./output-schemas.js";
import {
	DRAFT_REOPEN_CONTRACT,
	MEDIA_CATALOG_CONTRACT,
} from "../campaign/drafts-media.js";
export const DraftMediaReadInputSchema =
	DRAFT_REOPEN_CONTRACT.mcp.definition.schema;
export const DRAFT_MEDIA_READ_TOOL_DEFINITION = {
	...DRAFT_REOPEN_CONTRACT.mcp.definition,
	outputSchema: createOutputEnvelopeSchema(
		Schema.Union([
			DRAFT_REOPEN_CONTRACT.mobile.responseSchema,
			MEDIA_CATALOG_CONTRACT.mobile.responseSchema,
		]),
	),
};
