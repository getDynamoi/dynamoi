import type { McpServer } from "@modelcontextprotocol/server";
import type { Json } from "effect/Schema";

const mimeType = "application/json";

export function jsonResourceRegistrar(server: McpServer) {
	return (
		name: string,
		uri: string,
		{ title, description }: { title: string; description?: string },
		read: () => Json,
	) =>
		server.registerResource(
			name,
			uri,
			description === undefined
				? { mimeType, title }
				: { description, mimeType, title },
			(url) => ({
				contents: [{ mimeType, text: JSON.stringify(read()), uri: url.href }],
			}),
		);
}
