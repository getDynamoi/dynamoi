import { AnyOutputEnvelopeSchema } from "./output-schemas.js";
import {
	PUBLIC_SMART_LINK_DEFINITION,
	PUBLIC_SPOTIFY_POPULARITY_CONTRACT,
	PUBLIC_YOUTUBE_CHANNEL_AUDIT_CONTRACT,
} from "../agent-discovery/public-try-tools.js";

// Zero-auth, read-only "try before signup" tools, filtered by profile. Their
// empty scopes advertise the noauth security scheme.
export const PUBLIC_TRY_TOOL_DEFINITIONS = [
	{
		...PUBLIC_SMART_LINK_DEFINITION,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	{
		...PUBLIC_SPOTIFY_POPULARITY_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
	{
		...PUBLIC_YOUTUBE_CHANNEL_AUDIT_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
] as const;
