import type { DynamoiMcpToolProfile } from "../server/create-server.js";

declare const __DYNAMOI_MCP_CATALOG_SCOPES__: Record<
	DynamoiMcpToolProfile,
	readonly string[]
>;

/** @public Resource scope ceilings for the advertised tool profiles. */
export function getDynamoiCatalogScopes(
	profile: DynamoiMcpToolProfile,
): string[] {
	return [...__DYNAMOI_MCP_CATALOG_SCOPES__[profile]];
}
