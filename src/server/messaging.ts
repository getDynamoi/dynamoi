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
	"Dynamoi runs Instagram and Facebook ads for your music and YouTube ads for your videos. Keep your distributor. Share a Spotify release with one free Smart Link, prepare a campaign and compare the cost per save across releases. Track listener trends and your Dynamoi Score. Artists who distribute through Dynamoi can also check their own royalties. Use the dashboard for YouTube channel reports and setup.";

/** Registry limit for `server.json` descriptions. */
export const DYNAMOI_MCP_REGISTRY_DESCRIPTION_MAX_LENGTH = 100;
