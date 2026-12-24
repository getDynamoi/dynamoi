// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import {
	enumWire,
	WireUuid,
	maxWire,
	minWire,
	optionalWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

/** @public Published npm API of `@dynamoi/mcp/onboarding/reads`; external consumers may import it. */
export const PlatformStatusInputSchema = strictStruct({
	artistId: formatWire(Schema.String, WireUuid),
	format: optionalWire(enumWire(["json", "summary"])),
	onboardingAttemptId: optionalWire(
		maxWire(minWire(trimWire(Schema.String), 1), 120),
	),
	onboardingFlow: optionalWire(enumWire(["meta", "youtube"])),
});

export const ONBOARDING_PLATFORM_STATUS_CONTRACT = {
	capabilityId: "onboarding_and_auth",
	kind: "query",
	version: 1,
	mcp: {
		definition: {
			description:
				"Use this when the user wants to know whether Spotify, Meta, or YouTube are connected and what setup steps still block launches. When polling after a connection-start flow, pass the returned onboardingAttemptId and onboardingFlow so Dynamoi ops can correlate the browser step. Do not use this for detailed billing questions. Never use this to personalize generic Instagram or marketing-advice questions.",
			destructiveHint: false,
			name: "dynamoi_get_platform_status",
			openWorldHint: false,
			readOnlyHint: true,
			schema: PlatformStatusInputSchema,
			title: "Check artist connections",
			profiles: { full: "advertised", directory: "advertised" },
		},
		scopes: ["dynamoi:read", "dynamoi:platform.read"],
		directoryReason: "Existing reviewed campaign setup readiness read.",
	},
} as const;
