import {
	type CacheHint,
	ProtocolError,
	ProtocolErrorCode,
} from "@modelcontextprotocol/server";
import {
	type Skill,
	SkillsExtension,
	type SkillSource,
} from "@modelcontextprotocol/server/ext/skills";
import {
	DYNAMOI_EMBEDDED_SKILLS,
	type EmbeddedSkill,
} from "./embedded-skills.generated";

const SKILLS_CACHE_HINT: CacheHint = {
	cacheScope: "public",
	ttlMs: 60 * 60 * 1000,
};

const skillUri = (skill: EmbeddedSkill) => `skill://${skill.name}/SKILL.md`;

/** Exact public allowlist for unauthenticated `resources/read`. */
export const DYNAMOI_PUBLIC_SKILL_URIS: ReadonlySet<string> = new Set(
	DYNAMOI_EMBEDDED_SKILLS.map(skillUri),
);

function createDynamoiSkillsExtension(
	toolProfile: "directory" | "full",
): SkillsExtension {
	const entries: Skill[] = DYNAMOI_EMBEDDED_SKILLS.map((skill) => {
		const { digest, size } = skill[toolProfile];
		const uri = skillUri(skill);
		return {
			frontmatter: { description: skill.description, name: skill.name },
			resources: [{ digest, size, uri }],
			uri,
		};
	});
	const skillByUri = new Map(entries.map((entry) => [entry.uri, entry]));
	const textByUri = new Map(
		DYNAMOI_EMBEDDED_SKILLS.map((skill) => [
			skillUri(skill),
			skill[toolProfile].text,
		]),
	);
	const listedResources = DYNAMOI_EMBEDDED_SKILLS.map((skill) => ({
		description: skill.description,
		mimeType: "text/markdown",
		name: `skill-${skill.name}`,
		title: skill.name,
		uri: skillUri(skill),
	}));

	const source: SkillSource = {
		get: (uri) => Promise.resolve(skillByUri.get(uri)),
		// The catalog is a single page, so no cursor is ever issued.
		list: (params) =>
			params.cursor !== undefined
				? Promise.reject(
						new ProtocolError(
							ProtocolErrorCode.InvalidParams,
							"Invalid skills/list cursor",
						),
					)
				: Promise.resolve({ skills: [...entries] }),
		listResources: () => Promise.resolve([...listedResources]),
		read: (uri) => {
			const text = textByUri.get(uri);
			return Promise.resolve(
				text === undefined ? undefined : { mimeType: "text/markdown", text },
			);
		},
	};

	return new SkillsExtension({
		cacheHint: SKILLS_CACHE_HINT,
		source,
		strict: true,
	});
}

const extensionCache: Partial<Record<"directory" | "full", SkillsExtension>> =
	{};

/** Shared SEP-2640 Skills extension serving canonical skills for a profile. */
export function getDynamoiSkillsExtension(
	toolProfile: "directory" | "full",
): SkillsExtension {
	return (extensionCache[toolProfile] ??=
		createDynamoiSkillsExtension(toolProfile));
}
