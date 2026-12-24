// @generated from shared public contracts. Do not edit.
import { optionalWire } from "../wire-schema.js";
import * as Schema from "effect/Schema";

/** @public Published by the standalone SDK. */
export const AgentAboutLinksSchema = Schema.Struct({
	dashboard: Schema.String,
	pricing: optionalWire(Schema.String),
	signIn: Schema.String,
	support: Schema.String,
});

/** @public Published by the standalone SDK. */
export const AgentAboutDataSchema = Schema.Struct({
	links: AgentAboutLinksSchema,
	markdown: Schema.String,
	summary: Schema.String,
});

/** @public Published by the standalone SDK. */
export const AgentAboutResponseSchema = Schema.Struct({
	status: Schema.Literal("success"),
	data: AgentAboutDataSchema,
});

const definition = {
	description:
		"Use this when someone asks what Dynamoi does or how to get started. Explain how artists can share a song, promote it and see what worked while keeping their distributor. No sign-in is needed. Returns the canonical About Dynamoi text plus a short structured summary covering free Smart Links, managed Smart Campaigns, YouTube campaigns, distribution, company facts, support, and getting started. This is read-only product information, not account data.",
	destructiveHint: false,
	idempotentHint: true,
	name: "dynamoi_about",
	openWorldHint: false,
	readOnlyHint: true,
	schema: Schema.Record(Schema.String, Schema.Never),
	title: "What Dynamoi does",
} as const;

export const AGENT_ABOUT_CONTRACT = {
	capabilityId: "agent_orientation",
	kind: "query",
	version: 1,
	mcp: {
		definition: {
			...definition,
			profiles: { full: "advertised", directory: "advertised" },
		},
		scopes: [],
		directoryReason:
			"Public profile-aware company orientation remains available before sign-in.",
	},
	mobile: { responseSchema: AgentAboutResponseSchema },
} as const;
