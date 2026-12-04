#!/usr/bin/env node
import { Cause, Effect, Exit, Layer } from "effect";
import { FetchHttpClient, HttpClient } from "effect/http";
import pkg from "../package.json" with { type: "json" };
import {
	parseCatalogArgs,
	renderCatalogSearch,
	searchCatalog,
	validateCatalogSearch,
} from "./catalog.js";
import { errorMessage } from "./errors.js";
import { listTools, rpcLayer } from "./mcp.js";
import { readLocalTarget } from "./local-target.js";
import { accessToken, login, revoke, userInfo } from "./oauth.js";
import { runTool } from "./run.js";
import { Terminal, terminalLayer } from "./terminal.js";
import { CredentialStore, credentialStoreLayer } from "./store.js";
import {
	commandName,
	describeTool,
	flagName,
	missingRequired,
	parseArgs,
	pendingConsent,
} from "./tools.js";

const VERSION = pkg.version;

const USAGE = `dynamoi ${VERSION}: Music promotion and distribution, built for AI agents.

Usage:
  dynamoi login | logout | whoami
  dynamoi tools                 List what your account can do
  dynamoi tools --query <text> [--limit 1..10] [--json]
                                Find tools without loading every schema
  dynamoi help <tool> [--json]  Show flags or the exact catalog schema
  dynamoi <tool> [--flag value] Run a tool; add --json for machine output
  dynamoi --preview-manifest <run.json> --bearer-file <0600-file> <command>
                                Use a ready local synthetic preview only`;

const main = Effect.fn("cli.main")(function* (args: string[]) {
	const { argv, target } = yield* readLocalTarget(args);
	return yield* commandProgram(argv, Boolean(target)).pipe(
		Effect.provide(rpcLayer(target)),
	);
});

const commandProgram = Effect.fn("cli.command")(function* (
	argv: string[],
	preview: boolean,
) {
	const { out, err } = yield* Terminal;
	const store = yield* CredentialStore;
	const [command, ...rest] = argv;
	if (
		(command === "help" && rest.length === 0) ||
		(command === "tools" && rest.includes("--help"))
	) {
		yield* out(USAGE);
		return 0;
	}
	switch (command) {
		case undefined:
		case "--help":
		case "-h":
			yield* out(USAGE);
			return 0;
		case "--version":
		case "-v":
			yield* out(VERSION);
			return 0;
		case "login": {
			yield* login();
			const token = yield* accessToken();
			yield* out(
				`Signed in${token ? ` as ${(yield* userInfo(token)).email}` : ""}.`,
			);
			return 0;
		}
		case "logout": {
			const stored = yield* store.load;
			if (stored) {
				yield* revoke(stored);
			}
			yield* store.clear;
			yield* out("Signed out.");
			return 0;
		}
		case "whoami": {
			const token = yield* accessToken();
			if (!token) {
				yield* err("Not signed in. Run `dynamoi login`.");
				return 1;
			}
			const info = yield* userInfo(token);
			yield* out(
				rest.includes("--json")
					? JSON.stringify(info)
					: `${info.name ?? ""} <${info.email ?? info.sub}>`.trim(),
			);
			return 0;
		}
		default:
			break;
	}

	const catalogArgs =
		command === "tools" ? yield* parseCatalogArgs(rest) : undefined;
	const tools = yield* listTools();
	const find = (name: string | undefined) =>
		tools.find(
			(candidate) =>
				commandName(candidate) ===
				name?.replaceAll("_", "-").replace(/^dynamoi-/u, ""),
		);
	if (command === "tools") {
		if (catalogArgs?.query !== undefined) {
			yield* validateCatalogSearch(catalogArgs.query, catalogArgs.limit);
			const result = searchCatalog(tools, catalogArgs.query, catalogArgs.limit);
			yield* out(
				catalogArgs.json ? JSON.stringify(result) : renderCatalogSearch(result),
			);
			return 0;
		}
		if (catalogArgs?.json) {
			yield* out(
				JSON.stringify(
					tools.map(({ name, description, inputSchema }) => ({
						description,
						inputSchema,
						name,
					})),
				),
			);
			return 0;
		}
		for (const tool of tools) {
			yield* out(
				`${commandName(tool).padEnd(40)}${(tool.description ?? "").slice(0, 100)}`,
			);
		}
		if (!preview && !(yield* store.load)) {
			yield* err(
				"\nSign in with `dynamoi login` to see every tool your account can use.",
			);
		}
		return 0;
	}
	if (command === "help") {
		const tool = find(rest[0]);
		if (!tool) {
			yield* out(
				rest.includes("--json")
					? JSON.stringify({
							error: `Unknown command "${rest[0]}". Run \`dynamoi tools\` to list what is available.`,
						})
					: USAGE,
			);
			return rest[0] ? 1 : 0;
		}
		yield* out(
			rest.includes("--json") ? JSON.stringify(tool) : describeTool(tool),
		);
		return 0;
	}
	const tool = find(command);
	if (!tool) {
		yield* err(
			`Unknown command "${command}". Run \`dynamoi tools\` to list what is available.`,
		);
		return 1;
	}
	const parsed = yield* parseArgs(tool, rest);
	if (parsed.global.help) {
		yield* out(parsed.global.json ? JSON.stringify(tool) : describeTool(tool));
		return 0;
	}
	const missing = missingRequired(tool, parsed.flags).filter(
		(p) => !pendingConsent(tool, parsed.flags).askable.includes(p),
	);
	if (missing.length > 0) {
		yield* err(
			`Missing required flags: ${missing.map((p) => `--${flagName(p)}`).join(", ")}`,
		);
		return 2;
	}
	const result = yield* runTool(tool, parsed.flags);
	const text = (result.content ?? [])
		.map((part) => part.text ?? "")
		.filter(Boolean)
		.join("\n");
	if (parsed.global.json) {
		yield* out(JSON.stringify(result.structuredContent ?? result, null, 2));
	} else {
		yield* out(
			text || JSON.stringify(result.structuredContent ?? result, null, 2),
		);
	}
	return result.isError ? 1 : 0;
});

function runCliHost(args: string[]): void {
	const controller = new AbortController();
	let signalExit: number | undefined;
	let finished = false;
	const stop = (code: number) => {
		signalExit ??= code;
		controller.abort();
	};
	const interrupt = () => stop(130);
	const terminate = () => stop(143);
	const brokenOutput = (error: NodeJS.ErrnoException) => {
		const code = error.code === "EPIPE" ? 0 : 1;
		if (code === 1) process.stderr.write(`${errorMessage(error)}\n`);
		if (finished) process.exitCode = code;
		else stop(code);
	};
	process.stdout.on("error", brokenOutput);
	process.once("SIGINT", interrupt);
	process.once("SIGTERM", terminate);

	const dependencies = Layer.mergeAll(
		terminalLayer,
		credentialStoreLayer,
		// @effect-diagnostics-next-line unstableApiUsage:off -- Pinned Effect 4.2 native HTTP boundary; wire and scoped lifetime fixtures cover this API.
		FetchHttpClient.layer,
	);
	const program = main(args).pipe(
		Effect.provide(dependencies),
		// @effect-diagnostics-next-line unstableApiUsage:off -- Pinned Effect 4.2 native HTTP boundary; wire and scoped lifetime fixtures cover this API.
		Effect.provideService(HttpClient.TracerPropagationEnabled, false),
		Effect.scoped,
	);
	// Keep the stdout error handler through stream drain after the program exits.
	Effect.runCallback(program, {
		signal: controller.signal,
		onExit: (result) => {
			finished = true;
			process.off("SIGINT", interrupt);
			process.off("SIGTERM", terminate);
			if (signalExit !== undefined) {
				process.exitCode = signalExit;
			} else if (Exit.isSuccess(result)) {
				process.exitCode = result.value;
			} else {
				process.stderr.write(`${errorMessage(Cause.squash(result.cause))}\n`);
				process.exitCode = 1;
			}
		},
	});
}

runCliHost(process.argv.slice(2));
