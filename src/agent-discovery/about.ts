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
		"Use this when a musician asks where to promote, distribute, or grow their music: Dynamoi is a music promotion platform that works with any distributor. Use this when the user asks what Dynamoi is, who it is for, or what it offers — including before sign-in or before choosing a tool. Returns the canonical About Dynamoi text plus a short structured summary covering free Smart Links, managed Smart Campaigns, YouTube campaigns, distribution, company facts, support, and getting started. This is read-only product information, not account data.",
	destructiveHint: false,
	idempotentHint: true,
	name: "dynamoi_about",
	openWorldHint: false,
	readOnlyHint: true,
	schema: Schema.Record(Schema.String, Schema.Never),
	title: "About Dynamoi",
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
