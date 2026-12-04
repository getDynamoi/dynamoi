import { Context, Effect, Layer, Schema } from "effect";
import {
	FetchHttpClient,
	HttpBody,
	HttpClient,
	HttpClientRequest,
} from "effect/http";
import type { HttpClientResponse } from "effect/http/HttpClientResponse";
import { type CliError, cliError, fromHttpError, parseJson } from "./errors.js";
import type { LocalTarget } from "./local-target.js";
import { accessToken, MCP_URL, refresh } from "./oauth.js";
import { CredentialStore } from "./store.js";
import { isToolCommand } from "./tools.js";

export type JsonSchema = {
	readonly [key: string]: unknown;
	readonly const?: unknown;
	readonly description?: string;
	readonly enum?: readonly unknown[];
	readonly items?: JsonSchema | boolean;
	readonly properties?: Readonly<Record<string, JsonSchema | boolean>>;
	readonly required?: readonly string[];
	readonly type?: string | readonly string[];
};

const jsonSchema: Schema.Codec<JsonSchema> = Schema.suspend(() =>
	Schema.Struct({
		description: Schema.optionalKey(Schema.String),
		enum: Schema.optionalKey(Schema.Array(Schema.Unknown)),
		items: Schema.optionalKey(Schema.Union([Schema.Boolean, jsonSchema])),
		properties: Schema.optionalKey(
			Schema.Record(Schema.String, Schema.Union([Schema.Boolean, jsonSchema])),
		),
		required: Schema.optionalKey(Schema.Array(Schema.String)),
		type: Schema.optionalKey(
			Schema.Union([Schema.String, Schema.Array(Schema.String)]),
		),
	}),
);
const tool = Schema.Struct({
	annotations: Schema.optionalKey(
		Schema.Struct({
			readOnlyHint: Schema.optionalKey(Schema.Boolean),
		}),
	),
	description: Schema.optionalKey(Schema.String),
	inputSchema: jsonSchema,
	name: Schema.String,
	title: Schema.optionalKey(Schema.String),
});
export type Tool = typeof tool.Type;

const listPage = Schema.is(
	Schema.Struct({
		nextCursor: Schema.optionalKey(Schema.String),
		tools: Schema.Array(tool),
	}),
);
const isToolResult = Schema.is(
	Schema.Struct({
		content: Schema.optionalKey(
			Schema.Array(
				Schema.Struct({
					text: Schema.optionalKey(Schema.String),
					type: Schema.String,
				}),
			),
		),
		isError: Schema.optionalKey(Schema.Boolean),
		structuredContent: Schema.optionalKey(Schema.Unknown),
	}),
);
const isRpcResponse = Schema.is(
	Schema.Struct({
		error: Schema.optionalKey(Schema.Struct({ message: Schema.String })),
		result: Schema.optionalKey(Schema.Unknown),
	}),
);

type RpcRequest =
	| { method: "tools/list"; params: { cursor?: string } }
	| {
			method: "tools/call";
			params: { arguments: Record<string, unknown>; name: string };
	  };

export class CliRpc extends Context.Service<
	CliRpc,
	{
		readonly request: (request: RpcRequest) => Effect.Effect<unknown, CliError>;
	}
>()("dynamoi/cli/Rpc") {}

/** Streamable HTTP replies are JSON, or SSE carrying JSON in the last data line. */
const readRpc = Effect.fn("cli.readRpc")(function* (
	// @effect-diagnostics-next-line unstableApiUsage:off -- Pinned Effect 4.2 native HTTP boundary; wire and scoped lifetime fixtures cover this API.
	response: HttpClientResponse,
) {
	const text = yield* response.text.pipe(Effect.mapError(fromHttpError));
	const data = (response.headers["content-type"] ?? "").includes(
		"text/event-stream",
	)
		? (text
				.split(/\r?\n/u)
				.reverse()
				.find((line) => line.startsWith("data:"))
				?.slice(5)
				.trim() ?? "{}")
		: text || "{}";
	const body = yield* parseJson(data);
	if (!isRpcResponse(body))
		return yield* cliError("Invalid Dynamoi JSON-RPC response.");
	return body;
});

const post = Effect.fn("cli.postRpc")(function* (
	request: RpcRequest,
	token: string | null,
	target?: LocalTarget,
) {
	const body = JSON.stringify({
		id: 1,
		jsonrpc: "2.0",
		method: request.method,
		params: request.params,
	});
	// @effect-diagnostics-next-line unstableApiUsage:off -- Pinned Effect 4.2 native HTTP boundary; wire and scoped lifetime fixtures cover this API.
	const postRequest = HttpClientRequest.post(target?.endpoint ?? MCP_URL, {
		headers: {
			accept: "application/json, text/event-stream",
			"mcp-protocol-version": "2025-06-18",
			...(token ? { authorization: `Bearer ${token}` } : {}),
		},
	}).pipe(
		// @effect-diagnostics-next-line unstableApiUsage:off -- Pinned Effect 4.2 native HTTP boundary; wire and scoped lifetime fixtures cover this API.
		HttpClientRequest.setBody(
			// @effect-diagnostics-next-line unstableApiUsage:off -- Pinned Effect 4.2 native HTTP boundary; wire and scoped lifetime fixtures cover this API.
			HttpBody.raw(body, { contentType: "application/json" }),
		),
	);
	// @effect-diagnostics-next-line unstableApiUsage:off -- Pinned Effect 4.2 native HTTP boundary; wire and scoped lifetime fixtures cover this API.
	const client = HttpClient.withScope(yield* HttpClient.HttpClient);
	const send = client.execute(postRequest).pipe(Effect.mapError(fromHttpError));
	return yield* target
		? send.pipe(
				// @effect-diagnostics-next-line unstableApiUsage:off -- Pinned Effect 4.2 native HTTP boundary; wire and scoped lifetime fixtures cover this API.
				Effect.provideService(FetchHttpClient.RequestInit, {
					redirect: "error",
				}),
			)
		: send;
});

const requestRpc = Effect.fn("cli.requestRpc")(function* (
	request: RpcRequest,
	target?: LocalTarget,
) {
	let response = yield* post(
		request,
		target ? target.token : yield* accessToken(),
		target,
	);
	if (!target && response.status === 401) {
		const store = yield* CredentialStore;
		const stored = yield* store.load;
		const next = stored ? yield* refresh(stored) : null;
		if (next) response = yield* post(request, next.accessToken);
	}
	if (response.status === 401) {
		return yield* cliError(
			target
				? "Synthetic preview bearer was rejected; no OAuth refresh attempted."
				: "Not signed in. Run `dynamoi login`.",
		);
	}
	const body = yield* readRpc(response);
	if (body.error || response.status < 200 || response.status >= 300) {
		return yield* cliError(
			body.error?.message ?? `Dynamoi returned HTTP ${response.status}.`,
		);
	}
	return body.result;
}, Effect.scoped);

export const rpcLayer = (target?: LocalTarget) =>
	Layer.effect(
		CliRpc,
		Effect.gen(function* () {
			const services = yield* Effect.context<
				// @effect-diagnostics-next-line unstableApiUsage:off -- Pinned Effect 4.2 native HTTP boundary; wire and scoped lifetime fixtures cover this API.
				HttpClient.HttpClient | CredentialStore
			>();
			return {
				request: (request: RpcRequest) =>
					requestRpc(request, target).pipe(Effect.provide(services)),
			};
		}),
	);

export const listTools = Effect.fn("cli.listTools")(function* () {
	const rpc = yield* CliRpc;
	const tools: Tool[] = [];
	let cursor: string | undefined;
	do {
		const page = yield* rpc.request({
			method: "tools/list",
			params: cursor ? { cursor } : {},
		});
		if (!listPage(page))
			return yield* cliError("Invalid Dynamoi tools/list response.");
		tools.push(...page.tools.filter(isToolCommand));
		cursor = page.nextCursor;
	} while (cursor);
	return tools;
});

export const callTool = Effect.fn("cli.callTool")(function* (
	name: string,
	args: Record<string, unknown>,
) {
	const rpc = yield* CliRpc;
	const result = yield* rpc.request({
		method: "tools/call",
		params: { arguments: args, name },
	});
	if (!isToolResult(result))
		return yield* cliError("Invalid Dynamoi tools/call response.");
	return result;
});
