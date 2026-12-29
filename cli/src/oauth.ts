import { Clock, Effect, Fiber, Schema } from "effect";
import { HttpBody, HttpClient, HttpClientRequest } from "effect/http";
import { createHash, randomBytes } from "node:crypto";
import { createServer, type Server } from "node:http";
import { callbackPage } from "./callback-page.js";
import { type CliError, cliError, fromError, fromHttpError } from "./errors.js";
import { Terminal } from "./terminal.js";
import { type Credentials, CredentialStore } from "./store.js";

const BASE_URL = "https://dynamoi.com";
export const MCP_URL = `${BASE_URL}/mcp`;
/**
 * The reviewed client metadata document is the client ID. Dynamoi owns its
 * name and registered loopback redirect URI (RFC 8252).
 */
const CLIENT_ID = "https://dynamoi.com/api/oauth/clients/dynamoi-cli";

const Metadata = Schema.Struct({
	authorization_endpoint: Schema.optionalKey(Schema.String),
	issuer: Schema.optionalKey(Schema.String),
	revocation_endpoint: Schema.optionalKey(Schema.String),
	scopes_supported: Schema.optionalKey(Schema.Array(Schema.String)),
	token_endpoint: Schema.optionalKey(Schema.String),
	userinfo_endpoint: Schema.optionalKey(Schema.String),
});
const TokenResponse = Schema.Struct({
	access_token: Schema.String,
	expires_in: Schema.optionalKey(Schema.Number),
	refresh_token: Schema.optionalKey(Schema.String),
	scope: Schema.optionalKey(Schema.String),
});
const isObject = Schema.is(Schema.Record(Schema.String, Schema.Unknown));

const serverMetadata = Effect.fn("cli.oauthMetadata")(function* () {
	const client = HttpClient.withScope(yield* HttpClient.HttpClient);
	const response = yield* client
		.get(`${BASE_URL}/.well-known/oauth-authorization-server`)
		.pipe(Effect.mapError(fromHttpError));
	if (response.status < 200 || response.status >= 300) {
		return yield* cliError(
			`Dynamoi sign-in is unavailable (HTTP ${response.status}).`,
		);
	}
	const json = yield* response.json.pipe(Effect.mapError(fromHttpError));
	return yield* Schema.decodeUnknownEffect(Metadata)(json).pipe(
		Effect.mapError(fromError),
	);
}, Effect.scoped);

const postForm = Effect.fn("cli.oauthForm")(function* (
	url: string,
	body: Record<string, string>,
) {
	const request = HttpClientRequest.post(url).pipe(
		HttpClientRequest.acceptJson,
		HttpClientRequest.setBody(
			HttpBody.raw(new URLSearchParams(body), {
				contentType: "application/x-www-form-urlencoded;charset=UTF-8",
			}),
		),
	);
	const client = HttpClient.withScope(yield* HttpClient.HttpClient);
	const response = yield* client
		.execute(request)
		.pipe(Effect.mapError(fromHttpError));
	const json = yield* response.json.pipe(Effect.orElseSucceed(() => undefined));
	if (response.status < 200 || response.status >= 300) {
		const description = isObject(json)
			? (json["error_description"] ?? json["error"])
			: undefined;
		return yield* cliError(
			description === null || description === undefined
				? `HTTP ${response.status}`
				: String(description),
		);
	}
	return json;
}, Effect.scoped);

const toCredentials = Effect.fn("cli.oauthCredentials")(function* (
	token: typeof TokenResponse.Type,
	clientId: string,
	previous?: Credentials,
) {
	const refreshToken = token.refresh_token ?? previous?.refreshToken;
	return {
		accessToken: token.access_token,
		clientId,
		expiresAt:
			(yield* Clock.currentTimeMillis) + (token.expires_in ?? 3600) * 1000,
		...(refreshToken === undefined ? {} : { refreshToken }),
		scope: token.scope ?? previous?.scope ?? "",
	} satisfies Credentials;
});

const listen = (server: Server) =>
	Effect.callback<number, CliError>((resume) => {
		const onError = (error: Error) => {
			server.off("listening", onListening);
			resume(Effect.fail(fromError(error)));
		};
		const onListening = () => {
			server.off("error", onError);
			const address = server.address();
			resume(
				address && typeof address !== "string"
					? Effect.succeed(address.port)
					: Effect.fail(cliError("Could not listen for browser sign-in.")),
			);
		};
		server.once("error", onError);
		server.once("listening", onListening);
		server.listen(0, "127.0.0.1");
		return Effect.sync(() => {
			server.off("listening", onListening);
			server.off("error", onError);
		});
	});

const closeServer = (server: Server) =>
	Effect.callback<void>((resume) => {
		server.close(() => resume(Effect.void));
		server.closeAllConnections();
	});

// A redirect may finish while the OS browser is still opening. Start the
// listener before binding the port and keep the first result until it is joined.
const waitForRedirect = (server: Server, state: string) =>
	Effect.callback<URLSearchParams, CliError>((resume) => {
		const onServerError = (error: Error) =>
			resume(Effect.fail(fromError(error)));
		let claimed = false;
		server.on("request", (request, response) => {
			const path = request.url ?? "/";
			const origin = "http://127.0.0.1";
			if (!URL.canParse(path, origin)) {
				response.writeHead(404).end();
				return;
			}
			const url = new URL(path, origin);
			if (url.pathname !== "/callback") {
				response.writeHead(404).end();
				return;
			}
			const ok = url.searchParams.get("state") === state;
			response.writeHead(ok ? 200 : 400, {
				"content-type": "text/html; charset=utf-8",
			});
			if (ok && !claimed) {
				claimed = true;
				const complete = () => {
					response.off("close", complete);
					resume(Effect.succeed(url.searchParams));
				};
				response.once("close", complete);
				response.end(callbackPage(true), complete);
				return;
			}
			response.end(callbackPage(ok));
		});
		server.on("error", onServerError);
		server.once("close", () => {
			server.off("error", onServerError);
		});
	});

const browserSignIn = Effect.fn("cli.browserSignIn")(
	function* (
		meta: typeof Metadata.Type,
		state: string,
		verifier: string,
		scopes: readonly string[],
	) {
		const io = yield* Terminal;
		const authorize = yield* Effect.try({
			try: () => new URL(meta.authorization_endpoint ?? ""),
			catch: fromError,
		});
		const server = yield* Effect.acquireRelease(
			Effect.sync(() => createServer()),
			closeServer,
		);
		const redirect = yield* Effect.forkScoped(waitForRedirect(server, state), {
			startImmediately: true,
		});
		const port = yield* listen(server);
		const redirectUri = `http://127.0.0.1:${port}/callback`;
		authorize.search = new URLSearchParams({
			client_id: CLIENT_ID,
			code_challenge: createHash("sha256").update(verifier).digest("base64url"),
			code_challenge_method: "S256",
			redirect_uri: redirectUri,
			resource: MCP_URL,
			response_type: "code",
			scope: scopes.join(" "),
			state,
		}).toString();
		yield* io.out(`Open this URL to sign in to Dynamoi:\n${authorize}`);
		yield* io.open(authorize.toString());
		const params = yield* Fiber.join(redirect);
		return { params, redirectUri };
	},
	Effect.scoped,
	Effect.timeoutOrElse({
		duration: "5 minutes",
		orElse: () =>
			Effect.fail(cliError("Timed out waiting for browser sign-in.")),
	}),
);

/** OAuth 2.1 authorization code with PKCE over a loopback redirect (RFC 8252). */
export const login = Effect.fn("cli.login")(function* (
	required?: readonly string[],
) {
	const store = yield* CredentialStore;
	const meta = yield* serverMetadata();
	const state = randomBytes(16).toString("base64url");
	const verifier = randomBytes(32).toString("base64url");
	const supported = meta.scopes_supported ?? [];
	if (required?.some((scope) => !supported.includes(scope)))
		return yield* cliError(
			"The requested permissions are unavailable. Run `dynamoi login` to reconnect.",
		);
	const { params, redirectUri } = yield* browserSignIn(
		meta,
		state,
		verifier,
		required ?? supported,
	);
	const error = params.get("error");
	const code = params.get("code");
	if (error || !code) {
		return yield* cliError(
			params.get("error_description") ?? error ?? "Sign-in failed.",
		);
	}
	const iss = params.get("iss");
	if (iss && iss !== meta.issuer) {
		return yield* cliError("Sign-in response came from an unexpected issuer.");
	}
	const json = yield* postForm(meta.token_endpoint ?? "", {
		client_id: CLIENT_ID,
		code,
		code_verifier: verifier,
		grant_type: "authorization_code",
		redirect_uri: redirectUri,
		resource: MCP_URL,
	});
	const token = yield* Schema.decodeUnknownEffect(TokenResponse)(json).pipe(
		Effect.mapError(fromError),
	);
	const credentials = yield* toCredentials(token, CLIENT_ID);
	yield* store.save(credentials);
	return credentials;
});

/** The full endpoint challenges with the union of granted and required scopes. */
export function parseWwwAuthenticateChallenge(header: string | undefined) {
	if (!header || !/^Bearer\s+/iu.test(header)) return null;
	const fields = new Map(
		Array.from(
			header
				.replace(/^Bearer\s+/iu, "")
				.matchAll(/(?:^|,)\s*([a-z_]+)\s*=\s*"([^"]*)"/giu),
			(match) => [match[1]?.toLowerCase(), match[2]] as const,
		),
	);
	const scope = fields.get("scope");
	if (
		fields.get("error") !== "insufficient_scope" ||
		!scope ||
		!/^[a-z0-9:._-]+(?: [a-z0-9:._-]+)*$/iu.test(scope)
	)
		return null;
	return [...new Set(scope.split(" "))];
}

export const ensureScopes = Effect.fn("cli.ensureScopes")(function* (
	scopes: readonly string[],
) {
	const terminal = yield* Effect.serviceOption(Terminal);
	const required = scopes.join(" ");
	if (terminal._tag === "None" || !terminal.value.isTty)
		return yield* cliError(
			`Additional permissions required (${required}). Run \`dynamoi login --scope "${required}"\` in an interactive terminal, then retry.`,
		);
	yield* terminal.value.err(
		`Approve the requested permissions in your browser (${required}).`,
	);
	return yield* login(scopes).pipe(
		Effect.provideService(Terminal, terminal.value),
	);
});

export const refresh = Effect.fn("cli.refresh")(
	function* (credentials: Credentials) {
		if (!credentials.refreshToken) return null;
		const store = yield* CredentialStore;
		const meta = yield* serverMetadata();
		const json = yield* postForm(meta.token_endpoint ?? "", {
			client_id: credentials.clientId,
			grant_type: "refresh_token",
			refresh_token: credentials.refreshToken,
			resource: MCP_URL,
		});
		const token = yield* Schema.decodeUnknownEffect(TokenResponse)(json).pipe(
			Effect.mapError(fromError),
		);
		const next = yield* toCredentials(token, credentials.clientId, credentials);
		yield* store.save(next);
		return next;
	},
	Effect.orElseSucceed(() => null),
);

/** A usable access token, refreshed when it is within a minute of expiry. */
export const accessToken = Effect.fn("cli.accessToken")(function* () {
	const store = yield* CredentialStore;
	const stored = yield* store.load;
	if (!stored) return null;
	if (stored.expiresAt - (yield* Clock.currentTimeMillis) > 60_000) {
		return stored.accessToken;
	}
	return (yield* refresh(stored))?.accessToken ?? null;
});

export const revoke = Effect.fn("cli.revoke")(function* (
	credentials: Credentials,
) {
	const token = credentials.refreshToken ?? credentials.accessToken;
	const meta = yield* serverMetadata();
	if (meta.revocation_endpoint) {
		yield* postForm(meta.revocation_endpoint, {
			client_id: credentials.clientId,
			token,
		}).pipe(Effect.ignore);
	}
});

export const userInfo = Effect.fn("cli.userInfo")(function* (token: string) {
	const meta = yield* serverMetadata();
	const client = HttpClient.withScope(yield* HttpClient.HttpClient);
	const response = yield* client
		.get(meta.userinfo_endpoint ?? "", {
			headers: { authorization: `Bearer ${token}` },
		})
		.pipe(Effect.mapError(fromHttpError));
	if (response.status < 200 || response.status >= 300) {
		return yield* cliError(
			`Could not read the signed-in account (HTTP ${response.status}).`,
		);
	}
	const json = yield* response.json.pipe(Effect.mapError(fromHttpError));
	if (!isObject(json))
		return yield* cliError("Invalid signed-in account response.");
	return json;
}, Effect.scoped);
