import { strictStruct } from "../wire-collections.js";
import {
	WireUuid,
	lengthWire,
	maxWire,
	minWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

/** @public Published npm API of `@dynamoi/mcp/distribution/distribution-application`; external consumers may import it. */
export const DynamoiApplyForDistributionInputSchema = strictStruct({
	adultSignerAttestation: Schema.Literal(true),
	applicantCountry: lengthWire(trimWire(Schema.String), 2),
	artistId: formatWire(Schema.String, WireUuid),
	confirmApplicationSubmission: Schema.Literal(true),
	payoutCountry: lengthWire(trimWire(Schema.String), 2),
	taxResidencyCountry: lengthWire(trimWire(Schema.String), 2),
	userIntentSummary: maxWire(minWire(trimWire(Schema.String), 1), 500),
});

export const DISTRIBUTION_APPLICATION_CONTRACT = {
	capabilityId: "distribution_application",
	kind: "command",
	mcp: {
		definition: {
			description:
				"Submit an artist's application for Dynamoi music distribution after the user explicitly asks to apply and the artist has connected Spotify, has at least 1,000 Spotify followers and 10,000 verified monthly listeners, and has one verified artist-control proof. Check dynamoi_get_distribution_application first. Both audience targets must be verified before starting artist verification or applying. This records an application for manual review; it does not approve distribution, accept an agreement, submit a release, transfer rights, configure splits or tax forms, or deliver music to stores. All three valid ISO 3166-1 alpha-2 country or territory codes, an adult signer attestation, confirmApplicationSubmission=true, and a concise userIntentSummary are required. Country, tax, payout, sanctions, and provider-delivery checks remain manual progression gates after intake; a valid code does not imply approval. Repeated submission is idempotent for an active application.",
			destructiveHint: true,
			idempotentHint: true,
			name: "dynamoi_apply_for_distribution",
			openWorldHint: true,
			profiles: { directory: "advertised", full: "advertised" },
			readOnlyHint: false,
			schema: DynamoiApplyForDistributionInputSchema,
			title: "Apply for music distribution",
		},
		directoryReason:
			"The attested application submission is part of the reviewed directory catalog.",
		scopes: ["dynamoi:read", "dynamoi:distribution.apply"],
	},
	version: 1,
} as const;
