import {
	type CacheHint,
	type McpServer,
	ProtocolError,
	ProtocolErrorCode,
} from "@modelcontextprotocol/server";
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import {
	DYNAMOI_EMBEDDED_SKILLS,
	type EmbeddedSkill,
} from "./embedded-skills.generated";

/** MCP Skills Extension (SEP-2640) identifier. */
const DYNAMOI_SKILLS_EXTENSION = "io.modelcontextprotocol/skills";

const SKILLS_CACHE_HINT: CacheHint = {
	cacheScope: "public",
	ttlMs: 60 * 60 * 1000,
};

const skillUri = (skill: EmbeddedSkill) => `skill://${skill.name}/SKILL.md`;

/** Exact public allowlist for unauthenticated `resources/read`. */
export const DYNAMOI_PUBLIC_SKILL_URIS: ReadonlySet<string> = new Set(
	DYNAMOI_EMBEDDED_SKILLS.map(skillUri),
);

const SkillsListParams = Schema.toStandardSchemaV1(
	Schema.optional(Schema.Struct({ cursor: Schema.optional(Schema.String) })),
);
const SkillsGetParams = Schema.toStandardSchemaV1(
	Schema.Struct({ uri: Schema.String }),
);

class InvalidSkillsParams extends Schema.TaggedError<
	InvalidSkillsParams,
	{ readonly brand: unique symbol }
>()("InvalidSkillsParams", { message: Schema.String }) {}

const invalidParams = (error: InvalidSkillsParams) =>
	new ProtocolError(ProtocolErrorCode.InvalidParams, error.message);

/** Advertised in `initialize` capabilities on every profile. */
export const DYNAMOI_SKILLS_CAPABILITY = {
	[DYNAMOI_SKILLS_EXTENSION]: { directoryRead: false },
};

/** Serves the canonical skills over `skills/list`, `skills/get` and `resources/read`. */
export function registerDynamoiEmbeddedSkills(
	server: McpServer,
	toolProfile: "directory" | "full",
) {
	const entry = (skill: EmbeddedSkill) => {
		const { digest, size } = skill[toolProfile];
		const uri = skillUri(skill);
		return {
			frontmatter: { description: skill.description, name: skill.name },
			resources: [{ digest, size, uri }],
			uri,
		};
	};
	const cache = { cacheScope: "public", ttlMs: SKILLS_CACHE_HINT.ttlMs };

	const list = Effect.fn("Mcp.skillsList")(function* (
		params: { cursor?: string | undefined } | undefined,
	) {
		// The catalog is a single page, so no cursor is ever issued.
		if (params?.cursor !== undefined) {
			return yield* new InvalidSkillsParams({
				message: "Invalid skills/list cursor",
			});
		}
		return {
			...cache,
			resultType: "complete" as const,
			skills: DYNAMOI_EMBEDDED_SKILLS.map(entry),
		};
	});
	const get = Effect.fn("Mcp.skillsGet")(function* (uri: string) {
		const skill = DYNAMOI_EMBEDDED_SKILLS.find(
			(item) => skillUri(item) === uri,
		);
		if (!skill) {
			return yield* new InvalidSkillsParams({
				message: `Unknown skill: ${uri}`,
			});
		}
		return { ...cache, skill: entry(skill) };
	});

	server.server.setRequestHandler(
		"skills/list",
		{ params: SkillsListParams },
		(params) =>
			Effect.runSync(list(params).pipe(Effect.mapError(invalidParams))),
	);
	server.server.setRequestHandler(
		"skills/get",
		{ params: SkillsGetParams },
		({ uri }) => Effect.runSync(get(uri).pipe(Effect.mapError(invalidParams))),
	);

	for (const skill of DYNAMOI_EMBEDDED_SKILLS) {
		const uri = skillUri(skill);
		server.registerResource(
			`skill-${skill.name}`,
			uri,
			{
				cacheHint: SKILLS_CACHE_HINT,
				description: skill.description,
				mimeType: "text/markdown",
				title: skill.name,
			},
			() => ({
				contents: [
					{ mimeType: "text/markdown", text: skill[toolProfile].text, uri },
				],
			}),
		);
	}
}
