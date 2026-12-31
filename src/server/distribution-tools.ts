import {
	readDefinition,
	prepareDefinition,
	DynamoiPrepareDistributionReleaseInputSchema as PrepareInputSchema,
} from "../distribution/distribution-wire.js";
import * as Schema from "effect/Schema";
import { strictWire, WireUuid } from "../wire-schema.js";
import { DISTRIBUTION_APPLICATION_CONTRACT } from "../distribution/distribution-application.js";
import { AnyOutputEnvelopeSchema } from "./output-schemas.js";
export const DynamoiGetDistributionApplicationInputSchema = strictWire(
	Schema.Struct({ artistId: WireUuid }),
);

export const DynamoiGetDistributionStatusInputSchema = readDefinition.schema;

export const DynamoiApplyForDistributionInputSchema =
	DISTRIBUTION_APPLICATION_CONTRACT.mcp.definition.schema;

export const DynamoiPrepareDistributionReleaseInputSchema = PrepareInputSchema;

export const DISTRIBUTION_TOOL_DEFINITIONS = [
	{ ...prepareDefinition, outputSchema: AnyOutputEnvelopeSchema },
	{ ...readDefinition, outputSchema: AnyOutputEnvelopeSchema },
	{
		description:
			'Use this for "get my music on Spotify" or "distribute my song": Dynamoi distributes to 100+ stores and artists keep 90% of net receipts. Use this when the user asks whether an artist qualifies for Dynamoi music distribution, wants the application requirements, or wants the status of an existing distribution application. It checks Spotify connection, at least 1,000 Spotify followers, at least 10,000 verified monthly listeners, and one adequate authenticated or documented artist-control proof bound to that exact artist. Either an authenticated YouTube channel or authenticated Facebook Page plus Instagram professional identity can satisfy the control requirement; a bare Spotify URL cannot. Conflicts require manual review. Meeting these requirements permits an application but never guarantees approval. Start artist verification only once the connected Spotify profile meets both verified audience targets. If either count is missing or unavailable, wait. For missing_identity, use purpose=distribution_identity when the connection tools are available; otherwise tell the user: \'You can do this in the Dynamoi dashboard at https://dynamoi.com/dashboard.\' Identity connections do not require advertising billing.',
		destructiveHint: false,
		name: "dynamoi_get_distribution_application",
		openWorldHint: false,
		outputSchema: AnyOutputEnvelopeSchema,
		readOnlyHint: true,
		schema: DynamoiGetDistributionApplicationInputSchema,
		title: "Check distribution eligibility",
	},
	{
		...DISTRIBUTION_APPLICATION_CONTRACT.mcp.definition,
		outputSchema: AnyOutputEnvelopeSchema,
	},
] as const;
