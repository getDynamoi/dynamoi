import {
	createMcpHandler,
	isLegacyRequest,
	type McpHttpHandler,
	type McpServer,
	WebStandardStreamableHTTPServerTransport,
} from "@modelcontextprotocol/server";

import * as Console from "effect/Console";
import * as Effect from "effect/Effect";
import * as Exit from "effect/Exit";
import * as Scope from "effect/Scope";
import { McpHostFailure, runMcpHostEffect } from "../server/effect-boundary.js";

type HandleOptions = {
	createServer: () => McpServer;
	request: Request;
	parsedBody: unknown;
};

function methodNotAllowed(): Response {
	return new Response(
		JSON.stringify({
			error: { code: -32_000, message: "Method not allowed." },
			id: null,
			jsonrpc: "2.0",
		}),
		{
			headers: {
				Allow: "POST",
				"content-type": "application/json",
			},
			status: 405,
		},
	);
}

function detectLegacyHttpRequest(options: HandleOptions) {
	return Effect.tryPromise({
		try: () => isLegacyRequest(options.request, options.parsedBody),
		catch: (cause) => new McpHostFailure({ cause }),
	});
}

function connectLegacyTransport(
	server: McpServer,
	transport: WebStandardStreamableHTTPServerTransport,
) {
	return Effect.tryPromise({
		try: () => server.connect(transport),
		catch: (cause) => new McpHostFailure({ cause }),
	}).pipe(Effect.uninterruptible);
}

function requestLegacyTransport(
	transport: WebStandardStreamableHTTPServerTransport,
	request: Request,
	parsedBody: unknown,
) {
	// Closing the legacy SDK transport leaves its pending JSON-response Promise
	// unresolved. Abort settles this SDK wait as an interruption of this fiber;
	// the request owner still drains native work.
	return Effect.callback<Response, McpHostFailure>((resume) => {
		const { signal } = request;
		if (signal.aborted) return resume(Effect.interrupt);
		let settled = false;
		const settle = (effect: Effect.Effect<Response, McpHostFailure>) => {
			if (settled) return;
			settled = true;
			signal.removeEventListener("abort", abort);
			resume(effect);
		};
		const abort = () => settle(Effect.interrupt);
		signal.addEventListener("abort", abort, { once: true });
		const failure = (cause: unknown) =>
			settle(Effect.fail(new McpHostFailure({ cause })));
		try {
			transport
				.handleRequest(request, { parsedBody })
				.then((response) => settle(Effect.succeed(response)))
				.catch(failure);
		} catch (cause) {
			failure(cause);
		}
		if (settled) return;
		return Effect.sync(() => {
			settled = true;
			signal.removeEventListener("abort", abort);
		});
	}).pipe(Effect.interruptible);
}

function closeLegacyServer(server: McpServer) {
	return Effect.tryPromise({
		try: () => server.close(),
		catch: (cause) => new McpHostFailure({ cause }),
	});
}

function readLegacyResponseChunk(
	reader: ReadableStreamDefaultReader<Uint8Array>,
) {
	return Effect.tryPromise({
		try: () => reader.read(),
		catch: (cause) => new McpHostFailure({ cause }),
	});
}

function cancelLegacyResponse(
	reader: ReadableStreamDefaultReader<Uint8Array>,
	reason: unknown,
) {
	return Effect.tryPromise({
		try: () => reader.cancel(reason),
		catch: (cause) => new McpHostFailure({ cause }),
	});
}

// CUSTOM INTEROP SHIM (2025-era clients such as ChatGPT):
// MCP SDK v2 serves 2026-07-28 requests through `createMcpHandler`, which does
// not check Accept. Its 2025-era path (`WebStandardStreamableHTTPServerTransport`,
// also behind the built-in `legacyStatelessFallback`) still answers 406 unless
// Accept lists both `application/json` and `text/event-stream`, and the built-in
// fallback always streams SSE. ChatGPT's 2025-era requests send
// `Accept: application/json` only, so this path normalizes Accept for the SDK
// check and keeps JSON response mode for clients that did not ask for SSE.
const handleLegacyRequest = Effect.fn("Mcp.serveLegacy")(function* (
	options: HandleOptions,
) {
	const accept = options.request.headers.get("accept");
	const acceptsEventStream = accept?.includes("text/event-stream") ?? false;
	const acceptsJson =
		accept?.includes("application/json") || accept === "*/*" || !accept;
	const enableJsonResponse = !acceptsEventStream && Boolean(acceptsJson);

	let effectiveRequest = options.request;
	if (!(
		accept?.includes("application/json") && accept.includes("text/event-stream")
	)) {
		const headers = new Headers(options.request.headers);
		headers.set("accept", "application/json, text/event-stream");
		// parsedBody is handed to the transport, so the request body is never read.
		effectiveRequest = new Request(options.request.url, {
			headers,
			method: options.request.method,
			signal: options.request.signal,
		});
	}

	// Each request owns a stateless server and transport: serverless routing
	// cannot guarantee a reusable session reaches the same process. Both close
	// once the response is complete or the client disconnects.
	const server = options.createServer();
	const transport = new WebStandardStreamableHTTPServerTransport({
		enableJsonResponse,
		sessionIdGenerator: undefined,
	});
	const scope = yield* Scope.make();
	const signal = options.request.signal;
	const close = yield* Effect.cached(Scope.close(scope, Exit.void));
	const onAbort = () => {
		void runMcpHostEffect(close);
	};
	yield* Scope.addFinalizer(
		scope,
		closeLegacyServer(server).pipe(
			Effect.catch((error) => Console.error(error.cause)),
			Effect.ensuring(
				Effect.sync(() => signal.removeEventListener("abort", onAbort)),
			),
		),
	);

	const response = yield* Effect.gen(function* () {
		yield* connectLegacyTransport(server, transport);
		if (signal.aborted) return yield* Effect.interrupt;
		signal.addEventListener("abort", onAbort, { once: true });
		return yield* requestLegacyTransport(
			transport,
			effectiveRequest,
			options.parsedBody,
		);
	}).pipe(
		Effect.onExit((exit) => (Exit.isFailure(exit) ? close : Effect.void)),
	);
	if (!(response.body && isEventStream(response))) {
		yield* close;
		return response;
	}

	const reader = response.body.getReader();
	const release = yield* Effect.cached(
		close.pipe(Effect.ensuring(Effect.sync(() => reader.releaseLock()))),
	);
	const pull = Effect.fn("Mcp.readLegacyResponse")(function* (
		controller: ReadableStreamDefaultController<Uint8Array>,
	) {
		const chunk = yield* readLegacyResponseChunk(reader).pipe(
			Effect.onExit((exit) => (Exit.isFailure(exit) ? release : Effect.void)),
		);
		if (chunk.done) {
			yield* release;
			controller.close();
		} else {
			controller.enqueue(chunk.value);
		}
	});
	const body = new ReadableStream<Uint8Array>({
		pull: (controller) => runMcpHostEffect(pull(controller)),
		cancel: (reason) =>
			runMcpHostEffect(
				cancelLegacyResponse(reader, reason).pipe(
					Effect.ignore,
					Effect.ensuring(release),
				),
			),
	});

	return new Response(body, {
		headers: response.headers,
		status: response.status,
		statusText: response.statusText,
	});
});

function isEventStream(response: Response): boolean {
	return (response.headers.get("content-type") ?? "").includes(
		"text/event-stream",
	);
}

// One SDK handler serves every modern request; each request supplies the
// server factory for its own principal and tool profile.
const modernServerFactories = new WeakMap<Request, () => McpServer>();
let modernHandler: McpHttpHandler | undefined;

function getModernHandler(): McpHttpHandler {
	modernHandler ??= createMcpHandler(
		({ requestInfo }) => {
			const createServer =
				requestInfo && modernServerFactories.get(requestInfo);
			if (!createServer) {
				throw new Error(
					"No MCP server factory is registered for this request.",
				);
			}
			return createServer();
		},
		{ legacy: "reject", responseMode: "json" },
	);
	return modernHandler;
}

function fetchModernRequest(handler: McpHttpHandler, options: HandleOptions) {
	return Effect.tryPromise({
		try: () =>
			handler.fetch(options.request, { parsedBody: options.parsedBody }),
		catch: (cause) => new McpHostFailure({ cause }),
	}).pipe(Effect.uninterruptible);
}

/**
 * Serves one stateless MCP POST. 2026-07-28 requests go through the SDK's
 * per-request handler; 2025-era requests (including `initialize`) go through
 * the legacy transport above. GET and DELETE have no stream or session to
 * serve, so both eras answer them with 405.
 */
export function handleMcpHttpRequest(
	options: HandleOptions,
): Promise<Response> {
	return runMcpHostEffect(handleMcpHttpRequestEffect(options));
}

export const handleMcpHttpRequestEffect = Effect.fn("Mcp.serveHttp")(function* (
	options: HandleOptions,
) {
	if (options.request.method.toUpperCase() !== "POST") {
		return methodNotAllowed();
	}
	const legacy = yield* detectLegacyHttpRequest(options);
	if (legacy) return yield* handleLegacyRequest(options);
	return yield* Effect.acquireUseRelease(
		Effect.sync(() =>
			modernServerFactories.set(options.request, options.createServer),
		),
		() => fetchModernRequest(getModernHandler(), options),
		() =>
			Effect.sync(() => {
				modernServerFactories.delete(options.request);
			}),
	);
});
