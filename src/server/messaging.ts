// Canonical public messaging for the Dynamoi MCP server. Registry metadata
// (package.json and server.json), the public server card, agent discovery
// documents, and docs metadata reuse these strings so the wording cannot drift.

/** Product name for the hosted MCP server. */
export const DYNAMOI_MCP_SERVER_NAME = "Dynamoi MCP Server";

/** One-line tagline. */
export const DYNAMOI_MCP_TAGLINE =
	"Create a Smart Link from a Spotify URL. Compare campaign costs, saves and follows.";

/**
 * Short description. The MCP Registry caps `server.json` descriptions at 100
 * characters, and `package.json` and `server.json` must equal this exactly.
 */
export const DYNAMOI_MCP_SHORT_DESCRIPTION =
	"Create free Smart Links, prepare Spotify campaigns and check ad results with your AI assistant.";

/** Standard description for docs metadata, listings, and discovery summaries. */
export const DYNAMOI_MCP_STANDARD_DESCRIPTION =
	"Connect your AI assistant to create free Smart Links, prepare Spotify campaigns for review and check ad performance. Use the Dynamoi dashboard to connect YouTube, choose videos and read channel reports. Smart Links are free, with no plan or subscription needed: a free smart link for music for every release, and a free link in bio for musicians through the artist hub. Works with any distributor. Distribution is optional and application-based: artists who distribute with Dynamoi can manage releases there too.";

/** Registry limit for `server.json` descriptions. */
export const DYNAMOI_MCP_REGISTRY_DESCRIPTION_MAX_LENGTH = 100;
