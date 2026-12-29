import * as Schema from "effect/Schema";
import type {
	CacheHint,
	ServerOptions,
	Tool,
} from "@modelcontextprotocol/server";
import {
	DYNAMOI_MCP_TOOL_SCOPES,
	getDynamoiToolScopes,
} from "../../auth/protected-resource.js";
import {
	ACCOUNT_SETTINGS_TOOL_DEFINITIONS,
	ARTIST_ANALYTICS_CONTRACT,
	ARTIST_INTAKE_TOOL_DEFINITION,
	BILLING_READ_MCP,
	createOutputEnvelopeSchema,
	passthroughWire,
	DELETE_ACCOUNT_TOOL_DEFINITIONS,
	DISTRIBUTION_TOOL_DEFINITIONS,
	DRAFT_MEDIA_READ_TOOL_DEFINITION,
	DYNAMOI_ABOUT_TOOL_DEFINITION,
	FULL_SMART_LINK_STUDIO_TOOL_DEFINITIONS,
	MEDIA_MODERATION_READ_CONTRACT,
	MediaModerationResponseSchema,
	mcpWireSchema,
	PHASE_1_TOOL_DEFINITIONS,
	PHASE_2_TOOL_DEFINITIONS,
	PHASE_3_TOOL_DEFINITIONS,
	PHASE_4_TOOL_DEFINITIONS,
	PHASE_ONBOARDING_TOOL_DEFINITIONS,
	PUBLIC_TRY_TOOL_DEFINITIONS,
	SHOP_HISTORY_TOOL_DEFINITION,
	SHOP_REBUY_TOOL_DEFINITIONS,
	SHOP_STATUS_TOOL_DEFINITIONS,
	SHOP_TOOL_DEFINITIONS,
	SHOP_VIDEO_TOOL_DEFINITIONS,
	SMART_CAMPAIGN_CREATIVE_TOOL_DEFINITION,
	SMART_LINK_THEME_PREVIEW_CONTRACT,
	SMART_LINK_THEME_PREVIEW_RESOURCE_URI,
	SMART_LINK_THEME_PREVIEW_TOOL_DEFINITION,
	SMART_LINK_UPDATE_OPERATION_TOOL_DEFINITIONS,
	SUPPORT_TOOL_DEFINITIONS,
	type WireSchema,
	wireJsonSchema,
} from "../../schemas.js";
import { WORKSPACE_METADATA } from "../workspace/resource";
import { WORKSPACE_TOOL_DEFINITION } from "../workspace/tool.js";
import { buildAdvertisedToolOutputSchema } from "./descriptive-schemas.js";
import { McpServerConfigurationError } from "./errors.js";

type DynamoiToolSecurityScheme =
	| {
			scopes: string[];
			type: "oauth2";
	  }
	| {
			type: "noauth";
	  };

/** A tool that needs no scopes is public and callable before sign-in. */
function buildDynamoiToolSecuritySchemes(
	scopes: readonly string[],
): DynamoiToolSecurityScheme[] {
	return scopes.length === 0
		? [{ type: "noauth" }]
		: [{ scopes: [...scopes], type: "oauth2" }];
}

type DynamoiToolMetadata = {
	securitySchemes: ReturnType<typeof buildDynamoiToolSecuritySchemes>;
	ui?: {
		resourceUri: string;
	};
	"openai/outputTemplate"?: string;
	"openai/ui"?: (typeof WORKSPACE_METADATA)["openai/ui"];
};

type DynamoiToolAnnotations = {
	destructiveHint: boolean;
	idempotentHint?: boolean;
	openWorldHint: boolean;
	readOnlyHint: boolean;
};

type ToolProfile = "full" | "directory";

type DynamoiToolRegistrationDescriptor = {
	description: string;
	destructiveHint: boolean;
	idempotentHint?: boolean;
	name: string;
	openWorldHint: boolean;
	profiles?: Readonly<Record<ToolProfile, "advertised" | "excluded">>;
	outputSchema: WireSchema;
	readOnlyHint: boolean;
	schema: WireSchema;
	title: string;
};

const DYNAMOI_TOOL_DEFINITIONS = [
	ARTIST_INTAKE_TOOL_DEFINITION,
	...ACCOUNT_SETTINGS_TOOL_DEFINITIONS,
	...DELETE_ACCOUNT_TOOL_DEFINITIONS,
	WORKSPACE_TOOL_DEFINITION,
	DYNAMOI_ABOUT_TOOL_DEFINITION,
	...PUBLIC_TRY_TOOL_DEFINITIONS,
	...PHASE_1_TOOL_DEFINITIONS,
	...PHASE_ONBOARDING_TOOL_DEFINITIONS,
	...PHASE_2_TOOL_DEFINITIONS,
	...PHASE_3_TOOL_DEFINITIONS,
	SMART_CAMPAIGN_CREATIVE_TOOL_DEFINITION,
	DRAFT_MEDIA_READ_TOOL_DEFINITION,
	{
		...MEDIA_MODERATION_READ_CONTRACT.mcp.definition,
		outputSchema: createOutputEnvelopeSchema(MediaModerationResponseSchema),
	},
	...DISTRIBUTION_TOOL_DEFINITIONS,
	...SHOP_TOOL_DEFINITIONS,
	SHOP_HISTORY_TOOL_DEFINITION,
	...SHOP_VIDEO_TOOL_DEFINITIONS,
	...SHOP_REBUY_TOOL_DEFINITIONS,
	...SHOP_STATUS_TOOL_DEFINITIONS,
	...SUPPORT_TOOL_DEFINITIONS,
	SMART_LINK_THEME_PREVIEW_TOOL_DEFINITION,
	...PHASE_4_TOOL_DEFINITIONS,
	...SMART_LINK_UPDATE_OPERATION_TOOL_DEFINITIONS,
	...FULL_SMART_LINK_STUDIO_TOOL_DEFINITIONS,
] as const satisfies readonly DynamoiToolRegistrationDescriptor[];

const DYNAMOI_TOOL_NAMES = DYNAMOI_TOOL_DEFINITIONS.map(
	(definition) => definition.name,
);
export type CatalogToolName = (typeof DYNAMOI_TOOL_NAMES)[number];
export type CatalogToolDefinition = Omit<
	DynamoiToolRegistrationDescriptor,
	"name"
> & {
	name: CatalogToolName;
};

export const MUTATING_TOOL_NAMES = new Set<string>(
	DYNAMOI_TOOL_DEFINITIONS.filter((definition) => !definition.readOnlyHint).map(
		(definition) => definition.name,
	),
);

const DIRECTORY_EXCLUDED_TOOL_NAMES = new Set<string>([
	"dynamoi_add_campaign_funds",
	"dynamoi_launch_campaign",
	"dynamoi_update_campaign",
	"dynamoi_shop_create_checkout",
	"dynamoi_shop_get_quote",
	"dynamoi_shop_list_orders",
	"dynamoi_set_artist_billing_country",
	"dynamoi_get_resume_funding",
	"dynamoi_delete_account",
]);

const FULL_PROFILE_DESCRIPTIONS: Record<string, string> = {
	dynamoi_get_artist_analytics: ARTIST_ANALYTICS_CONTRACT.mcp.descriptions.full,
	dynamoi_get_billing: BILLING_READ_MCP.descriptions.full,
	dynamoi_preview_smart_link_themes:
		SMART_LINK_THEME_PREVIEW_CONTRACT.mcp.descriptions.full,
};

// YouTube API Services data and functions stay in the first-party UI.
// Both discovery and dispatch (including calls by name) use this catalog.
const FIRST_PARTY_ONLY = new Set<CatalogToolName>([
	"dynamoi_audit_youtube_channel",
	"dynamoi_get_youtube_channel_data",
	"dynamoi_manage_youtube_draft",
	"dynamoi_attach_shop_order_video",
	"dynamoi_replace_shop_promotion_video",
	"dynamoi_restart_shop_promotion",
	"dynamoi_prepare_shop_rebuy_checkout",
	"dynamoi_start_youtube_channel_link",
]);
const ALL_TOOL_DEFINITIONS: readonly CatalogToolDefinition[] =
	DYNAMOI_TOOL_DEFINITIONS.filter(({ name }) => !FIRST_PARTY_ONLY.has(name));

const FULL_PROFILE_TOOL_DEFINITIONS: readonly CatalogToolDefinition[] =
	ALL_TOOL_DEFINITIONS.filter((definition) =>
		definition.profiles ? definition.profiles.full === "advertised" : true,
	).map((definition) => ({
		...definition,
		outputSchema: buildAdvertisedToolOutputSchema({
			canonical: definition.outputSchema,
			toolName: definition.name,
			toolProfile: "full",
		}),
		description:
			FULL_PROFILE_DESCRIPTIONS[definition.name] ?? definition.description,
	}));

const DIRECTORY_PROFILE_TOOL_DEFINITIONS: readonly CatalogToolDefinition[] =
	ALL_TOOL_DEFINITIONS.filter((definition) =>
		definition.profiles
			? definition.profiles.directory === "advertised"
			: !DIRECTORY_EXCLUDED_TOOL_NAMES.has(definition.name),
	).map((def) => ({
		...def,
		outputSchema: buildAdvertisedToolOutputSchema({
			canonical: def.outputSchema,
			toolName: def.name,
			toolProfile: "directory",
		}),
	}));

export const resourceOperations = {
	getArtist: {
		resource: "artist-resource",
		field: "artistId",
		template: "dynamoi://artist/{artistId}",
		title: "Artist",
		name: "dynamoi_get_artist",
		outputSchema: createOutputEnvelopeSchema(
			Schema.Union([
				passthroughWire(
					Schema.Struct({ id: Schema.String, name: Schema.String }),
				),
				passthroughWire(Schema.Struct({ summary: Schema.String })),
			]),
		),
	},
	getCampaign: {
		resource: "campaign-resource",
		field: "campaignId",
		template: "dynamoi://campaign/{campaignId}",
		title: "Campaign",
		name: "dynamoi_get_campaign",
	},
	getSmartLink: {
		resource: "smart-link-resource",
		field: "playLinkId",
		template: "dynamoi://smart-link/{playLinkId}",
		title: "Smart Link",
		name: "dynamoi_get_smart_link",
	},
	getSmartLinkArtistSettings: {
		resource: "smart-link-artist-settings-resource",
		field: "artistId",
		template: "dynamoi://artist/{artistId}/smart-link-settings",
		title: "Smart Link Artist Settings",
		name: "dynamoi_get_smart_link_artist_settings",
		outputSchema: createOutputEnvelopeSchema(
			passthroughWire(
				Schema.Struct({
					artistId: Schema.String,
					defaultTheme: Schema.String,
					isEnabled: Schema.Boolean,
				}),
			),
		),
	},
} as const;

export function getCachedProfileToolDefinitions(
	toolProfile: ToolProfile,
): readonly CatalogToolDefinition[] {
	return toolProfile === "full"
		? FULL_PROFILE_TOOL_DEFINITIONS
		: DIRECTORY_PROFILE_TOOL_DEFINITIONS;
}

function getDynamoiToolOAuthScopes(
	toolName: keyof typeof DYNAMOI_MCP_TOOL_SCOPES,
	providerScopes: readonly string[],
	toolProfile: ToolProfile,
): readonly string[] {
	const requiredScopes = getDynamoiToolScopes(toolName, toolProfile);
	const missingScopes = requiredScopes.filter(
		(scope) => !providerScopes.includes(scope),
	);
	if (missingScopes.length > 0) {
		throw new McpServerConfigurationError({
			message: `MCP provider does not support ${toolName} scopes: ${missingScopes.join(", ")}`,
		});
	}
	return requiredScopes;
}

// Lists vary by the caller's authorization, so clients may reuse them briefly
// but never share them across principals.
const PRIVATE_LIST_CACHE_HINT: CacheHint = {
	cacheScope: "private",
	ttlMs: 60000,
};
export const DYNAMOI_CACHE_HINTS: NonNullable<ServerOptions["cacheHints"]> = {
	"prompts/list": PRIVATE_LIST_CACHE_HINT,
	"resources/list": PRIVATE_LIST_CACHE_HINT,
	"resources/templates/list": PRIVATE_LIST_CACHE_HINT,
	"server/discover": PRIVATE_LIST_CACHE_HINT,
	"tools/list": PRIVATE_LIST_CACHE_HINT,
};

type JsonSchemaObject = Record<string, unknown>;
function isObjectShapedJsonSchema(schema: JsonSchemaObject): boolean {
	if (schema["type"] !== undefined) {
		return schema["type"] === "object";
	}
	if (
		[
			"properties",
			"patternProperties",
			"additionalProperties",
			"required",
		].some((key) => key in schema)
	) {
		return true;
	}
	return ["oneOf", "anyOf", "allOf"].some((key) => {
		const members = schema[key];
		return (
			Array.isArray(members) &&
			members.length > 0 &&
			members.every(
				(member) =>
					typeof member === "object" &&
					member !== null &&
					isObjectShapedJsonSchema(member as JsonSchemaObject),
			)
		);
	});
}

const advertisedInputSchemaCache = new WeakMap<WireSchema, JsonSchemaObject>();
const advertisedOutputSchemaCache = new WeakMap<WireSchema, JsonSchemaObject>();
const wireSchemaCache = new WeakMap<
	WireSchema,
	ReturnType<typeof mcpWireSchema>
>();

export type AdvertisedTool = Tool & {
	securitySchemes: DynamoiToolMetadata["securitySchemes"];
};
const advertisedToolsCache = new Map<string, readonly AdvertisedTool[]>();
const MAX_ADVERTISED_TOOLS_CACHE_ENTRIES = 16;

export type CachedToolCatalogEntry = {
	annotations: DynamoiToolAnnotations;
	def: CatalogToolDefinition;
	meta: DynamoiToolMetadata;
	outputSchema: WireSchema;
	title: string;
};

export type CachedToolCatalog = {
	byName: ReadonlyMap<string, CachedToolCatalogEntry>;
	entries: readonly CachedToolCatalogEntry[];
};

const toolCatalogCache = new Map<string, CachedToolCatalog>();
const MAX_TOOL_CATALOG_CACHE_ENTRIES = 16;

export function getCachedToolCatalog(
	toolProfile: ToolProfile,
	oauthScopes: readonly string[],
	cacheKey: string,
): CachedToolCatalog {
	const cached = toolCatalogCache.get(cacheKey);
	if (cached) return cached;
	const entries: CachedToolCatalogEntry[] = [];
	const byName = new Map<string, CachedToolCatalogEntry>();
	for (const def of getCachedProfileToolDefinitions(toolProfile)) {
		const title = def.title;
		const idempotentHint =
			"idempotentHint" in def && typeof def.idempotentHint === "boolean"
				? def.idempotentHint
				: undefined;
		const meta: DynamoiToolMetadata = {
			securitySchemes: buildDynamoiToolSecuritySchemes(
				getDynamoiToolOAuthScopes(def.name, oauthScopes, toolProfile),
			),
		};
		if (def.name === "dynamoi_preview_smart_link_themes") {
			meta["openai/outputTemplate"] = SMART_LINK_THEME_PREVIEW_RESOURCE_URI;
			meta.ui = { resourceUri: SMART_LINK_THEME_PREVIEW_RESOURCE_URI };
		}
		if (def.name === "dynamoi_open_workspace") {
			Object.assign(meta, WORKSPACE_METADATA);
		}
		const annotations: DynamoiToolAnnotations = {
			destructiveHint: def.destructiveHint,
			openWorldHint: def.openWorldHint,
			readOnlyHint: def.readOnlyHint,
		};
		if (typeof idempotentHint === "boolean") {
			annotations.idempotentHint = idempotentHint;
		}
		const { outputSchema } = def;
		const entry: CachedToolCatalogEntry = {
			annotations,
			def,
			meta,
			outputSchema,
			title,
		};
		entries.push(entry);
		byName.set(def.name, entry);
	}
	if (toolCatalogCache.size >= MAX_TOOL_CATALOG_CACHE_ENTRIES) {
		toolCatalogCache.clear();
	}
	const catalog: CachedToolCatalog = { byName, entries };
	toolCatalogCache.set(cacheKey, catalog);
	return catalog;
}

export function selectToolEntriesToRegister(
	catalog: CachedToolCatalog,
	registeredToolNames: readonly string[] | undefined,
): readonly CachedToolCatalogEntry[] {
	if (registeredToolNames === undefined) {
		return catalog.entries;
	}
	if (registeredToolNames.length === 0) {
		return [];
	}
	const selected: CachedToolCatalogEntry[] = [];
	const seen = new Set<string>();
	for (const toolName of registeredToolNames) {
		if (seen.has(toolName)) continue;
		const entry = catalog.byName.get(toolName);
		if (!entry) {
			return catalog.entries;
		}
		seen.add(toolName);
		selected.push(entry);
	}
	return selected;
}

export function cachedMcpWireSchema(
	schema: WireSchema,
): ReturnType<typeof mcpWireSchema> {
	const cached = wireSchemaCache.get(schema);
	if (cached) return cached;
	const compiled = mcpWireSchema(schema);
	wireSchemaCache.set(schema, compiled);
	return compiled;
}

/** The JSON Schema the SDK would advertise, without the `$schema` dialect key. */
function toAdvertisedJsonSchema(
	schema: WireSchema,
	io: "input" | "output",
): JsonSchemaObject {
	const cache =
		io === "input" ? advertisedInputSchemaCache : advertisedOutputSchemaCache;
	const cached = cache.get(schema);
	if (cached) return cached;
	// Some MCP clients reject schemas that carry `$schema`; it is informational.
	const { $schema: _dialect, ...jsonSchema } = wireJsonSchema(schema, {
		io,
		target: "draft-2020-12",
	}) as JsonSchemaObject;
	const result =
		jsonSchema["type"] === undefined &&
		(io === "input" || isObjectShapedJsonSchema(jsonSchema))
			? { type: "object", ...jsonSchema }
			: jsonSchema;
	cache.set(schema, result);
	return result;
}

export function buildAdvertisedToolsList(
	catalog: CachedToolCatalog,
	catalogCacheKey: string,
): { tools: AdvertisedTool[] } {
	const cached = advertisedToolsCache.get(catalogCacheKey);
	if (cached) return { tools: [...cached] };
	const built: AdvertisedTool[] = catalog.entries.map(
		({ annotations, def, meta, outputSchema, title }) => ({
			_meta: meta,
			annotations,
			description: def.description,
			inputSchema: toAdvertisedJsonSchema(
				def.schema,
				"input",
			) as Tool["inputSchema"],
			name: def.name,
			outputSchema: toAdvertisedJsonSchema(
				outputSchema,
				"output",
			) as Tool["outputSchema"],
			securitySchemes: meta.securitySchemes,
			title,
		}),
	);
	if (advertisedToolsCache.size >= MAX_ADVERTISED_TOOLS_CACHE_ENTRIES) {
		advertisedToolsCache.clear();
	}
	advertisedToolsCache.set(catalogCacheKey, built);
	return { tools: [...built] };
}
