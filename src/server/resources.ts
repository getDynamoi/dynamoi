import { type McpServer, ResourceTemplate } from "@modelcontextprotocol/server";
import * as Effect from "effect/Effect";
import { resourceOperations } from "./create-server/tool-catalog.js";
import * as Record from "effect/Record";
import type { NativePhase3Adapter, Phase3Adapter } from "./create-server";
import type { McpHostRunner } from "./effect-boundary.entrypoint";
import { invokeMcpAdapter } from "./sdk.adapter.js";
import { registerDynamoiReferenceResources } from "./reference-resources";
import { safeParseWire, WireUuid } from "../wire-schema";

export function registerDynamoiResources(
	server: McpServer,
	adapter: Phase3Adapter | NativePhase3Adapter,
	run: McpHostRunner,
) {
	registerDynamoiReferenceResources(server);

	for (const method of Record.keys(resourceOperations)) {
		const {
			resource: name,
			template,
			title,
			field,
		} = resourceOperations[method];
		const readResource = Effect.fn("Mcp.readResource")(function* (
			uri: URL,
			value: string | string[] | undefined,
		) {
			const parsed = safeParseWire(WireUuid, value);
			const envelope = parsed.success
				? yield* invokeMcpAdapter<
						import("../types").ResultEnvelope<unknown>,
						Error
					>(() => adapter[method]({ [field]: parsed.data }))
				: { message: `Invalid ${field}`, status: "error" };
			return {
				contents: [
					{
						mimeType: "application/json",
						text: JSON.stringify(envelope),
						uri: uri.href,
					},
				],
			};
		});
		server.registerResource(
			name,
			new ResourceTemplate(template, { list: () => ({ resources: [] }) }),
			{ mimeType: "application/json", title },
			(uri, variables, ctx) =>
				run(readResource(uri, variables[field]), ctx.mcpReq.signal),
		);
	}
}
