import { readFileSync } from "node:fs";
import path from "node:path";
import { Duration, Effect } from "effect";
import { runMcpHostEffect } from "../src/server/effect-boundary";

const EXPECTED_MCP_NAME = "io.github.getDynamoi/dynamoi";
const EXPECTED_PACKAGE_NAME = "@dynamoi/mcp";
const EXPECTED_REMOTE_URL = "https://dynamoi.com/mcp";
const REGISTRY_API_URL = "https://registry.modelcontextprotocol.io/v0/servers";

type JsonObject = Record<string, unknown>;

export type RegistryContract = {
	mcpName: string;
	packageName: string;
	server: JsonObject;
	version: string;
};

export type RegistryVersionPresence = "absent" | "current";

type RetryOptions = {
	attempts: number;
	check: () => Promise<void>;
	delayMs: number;
	sleep?: (delayMs: number) => Promise<void>;
};

function asObject(value: unknown, label: string): JsonObject {
	if (!value || typeof value !== "object" || Array.isArray(value)) {
		throw new Error(`${label} must be a JSON object.`);
	}
	return value as JsonObject;
}

function requiredString(
	object: JsonObject,
	key: string,
	label: string,
): string {
	const value = object[key];
	if (typeof value !== "string" || value.length === 0) {
		throw new Error(`${label}.${key} must be a non-empty string.`);
	}
	return value;
}

function stableJson(value: unknown): string {
	if (Array.isArray(value)) {
		return `[${value.map(stableJson).join(",")}]`;
	}
	if (value && typeof value === "object") {
		return `{${Object.entries(value as JsonObject)
			.sort(([left], [right]) => left.localeCompare(right))
			.map(([key, child]) => `${JSON.stringify(key)}:${stableJson(child)}`)
			.join(",")}}`;
	}
	return JSON.stringify(value);
}

function assertEqual(actual: unknown, expected: unknown, label: string): void {
	if (stableJson(actual) !== stableJson(expected)) {
		throw new Error(
			`${label} does not match server.json. Expected ${stableJson(expected)}, received ${stableJson(actual)}.`,
		);
	}
}

export function validateLocalContract(
	packageValue: unknown,
	serverValue: unknown,
): RegistryContract {
	const packageJson = asObject(packageValue, "package.json");
	const server = asObject(serverValue, "server.json");
	const packageName = requiredString(packageJson, "name", "package.json");
	const version = requiredString(packageJson, "version", "package.json");
	const mcpName = requiredString(packageJson, "mcpName", "package.json");
	const description = requiredString(server, "description", "server.json");

	if (packageName !== EXPECTED_PACKAGE_NAME) {
		throw new Error(
			`package.json.name must remain ${EXPECTED_PACKAGE_NAME}; received ${packageName}.`,
		);
	}
	if (mcpName !== EXPECTED_MCP_NAME) {
		throw new Error(
			`package.json.mcpName must remain ${EXPECTED_MCP_NAME}; received ${mcpName}.`,
		);
	}
	assertEqual(server.name, mcpName, "server.json.name");
	assertEqual(server.version, version, "server.json.version");
	const descriptionLength = Array.from(description).length;
	if (descriptionLength > 100) {
		throw new Error(
			`server.json.description must be at most 100 characters; received ${descriptionLength}.`,
		);
	}

	// Remote-only registry entry: the hosted endpoint is the product, and the
	// npm package is a library, not an installable server. Registry npm
	// ownership checks (`mcpName`) apply only to `packages` entries.
	if (server.packages !== undefined) {
		throw new Error(
			"server.json must be remote-only; remove the packages array.",
		);
	}
	assertEqual(
		server.remotes,
		[{ type: "streamable-http", url: EXPECTED_REMOTE_URL }],
		"server remotes",
	);

	return { mcpName, packageName, server, version };
}

export function validateNpmMetadata(
	contract: RegistryContract,
	metadataValue: unknown,
): void {
	const metadata = asObject(metadataValue, "npm metadata");
	assertEqual(metadata.name, contract.packageName, "npm package name");
	assertEqual(metadata.version, contract.version, "npm package version");
	assertEqual(metadata.mcpName, contract.mcpName, "npm MCP registry name");
}

export function validateRegistryResponse(
	contract: RegistryContract,
	responseValue: unknown,
): void {
	const response = asObject(responseValue, "MCP Registry response");
	if (!Array.isArray(response.servers)) {
		throw new Error("MCP Registry response.servers must be an array.");
	}

	const match = response.servers
		.map((entry, index) =>
			asObject(entry, `MCP Registry response.servers[${index}]`),
		)
		.map((entry) => asObject(entry.server, "MCP Registry server entry"))
		.find(
			(server) =>
				server.name === contract.mcpName && server.version === contract.version,
		);
	if (!match) {
		throw new Error(
			`MCP Registry does not expose ${contract.mcpName}@${contract.version}.`,
		);
	}

	validateRegistryServer(contract, match);
}

function validateRegistryServer(
	contract: RegistryContract,
	server: JsonObject,
): void {
	for (const key of [
		"$schema",
		"name",
		"title",
		"description",
		"version",
		"websiteUrl",
		"repository",
		"remotes",
	] as const) {
		assertEqual(server[key], contract.server[key], `MCP Registry ${key}`);
	}
	const packages = server.packages;
	if (
		packages !== undefined &&
		!(Array.isArray(packages) && packages.length === 0)
	) {
		throw new Error("MCP Registry entry must be remote-only (no packages).");
	}
}

const inspectRegistryVersionResponseEffect = (
	contract: RegistryContract,
	response: Response,
): Effect.Effect<RegistryVersionPresence, unknown> =>
	Effect.gen(function* () {
		if (response.status === 404) {
			return "absent" as const;
		}
		if (!response.ok) {
			return yield* Effect.fail(
				new Error(
					`MCP Registry version lookup returned HTTP ${response.status}.`,
				),
			);
		}
		const json = yield* Effect.tryPromise({
			try: () => response.json() as Promise<unknown>,
			catch: (cause) => cause,
		});
		return yield* Effect.try({
			try: () => {
				const body = asObject(json, "MCP Registry version response");
				const server = asObject(
					body.server,
					"MCP Registry version response.server",
				);
				validateRegistryServer(contract, server);
				return "current" as const;
			},
			catch: (cause) => cause,
		});
	});

export function inspectRegistryVersionResponse(
	contract: RegistryContract,
	response: Response,
): Promise<RegistryVersionPresence> {
	return runMcpHostEffect(
		inspectRegistryVersionResponseEffect(contract, response),
	);
}

type RetryEffectOptions = {
	attempts: number;
	check: Effect.Effect<void, unknown>;
	delayMs: number;
	sleep?: (delayMs: number) => Effect.Effect<void, unknown>;
};

const waitForContractEffect = ({
	attempts,
	check,
	delayMs,
	sleep = (duration) => Effect.sleep(Duration.millis(duration)),
}: RetryEffectOptions): Effect.Effect<void, unknown> =>
	Effect.gen(function* () {
		if (!Number.isInteger(attempts) || attempts < 1) {
			return yield* Effect.fail(
				new Error("Retry attempts must be a positive integer."),
			);
		}
		if (!Number.isFinite(delayMs) || delayMs < 0) {
			return yield* Effect.fail(
				new Error("Retry delay must be a non-negative number."),
			);
		}

		let lastError: unknown;
		for (let attempt = 1; attempt <= attempts; attempt += 1) {
			// propagation checks must remain ordered and bounded
			const outcome = yield* check.pipe(Effect.result);
			if (outcome._tag === "Success") {
				return;
			}
			const error: unknown = outcome.failure;
			lastError = error;
			if (attempt === attempts) {
				break;
			}
			const boundedDelay = Math.min(delayMs * 2 ** (attempt - 1), 20_000);
			process.stderr.write(
				`Contract check ${attempt}/${attempts} failed: ${error instanceof Error ? error.message : String(error)}. Retrying in ${boundedDelay}ms.\n`,
			);
			yield* sleep(boundedDelay);
		}
		if (lastError instanceof Error) {
			return yield* Effect.fail(
				new Error(lastError.message, { cause: lastError }),
			);
		}
		return yield* Effect.fail(
			new Error(`Contract check failed: ${String(lastError)}`),
		);
	});

export function waitForContract({
	attempts,
	check,
	delayMs,
	sleep,
}: RetryOptions): Promise<void> {
	return runMcpHostEffect(
		waitForContractEffect({
			attempts,
			check: Effect.tryPromise({
				try: () => check(),
				catch: (cause) => cause,
			}),
			delayMs,
			...(sleep
				? {
						sleep: (duration: number) =>
							Effect.tryPromise({
								try: () => sleep(duration),
								catch: (cause) => cause,
							}),
					}
				: {}),
		}),
	);
}

const readContract = (packageRoot: string) =>
	Effect.try({
		try: () =>
			validateLocalContract(
				JSON.parse(
					readFileSync(path.join(packageRoot, "package.json"), "utf8"),
				),
				JSON.parse(readFileSync(path.join(packageRoot, "server.json"), "utf8")),
			),
		catch: (cause) => cause,
	});

type RegistryJsonValue =
	| boolean
	| null
	| number
	| string
	| RegistryJsonValue[]
	| { [key: string]: RegistryJsonValue };

const fetchJson = (url: URL | string) =>
	Effect.gen(function* () {
		const response = yield* Effect.tryPromise({
			try: () =>
				fetch(url, {
					headers: { accept: "application/json" },
					redirect: "error",
				}),
			catch: (cause) => cause,
		});
		if (!response.ok) {
			return yield* Effect.fail(
				new Error(`GET ${url} returned HTTP ${response.status}.`),
			);
		}
		return yield* Effect.tryPromise({
			try: () => response.json() as Promise<RegistryJsonValue>,
			catch: (cause) => cause,
		});
	});

function parsePositiveInteger(
	value: string | undefined,
	fallback: number,
): number {
	if (value === undefined) {
		return fallback;
	}
	const parsed = Number(value);
	if (!Number.isInteger(parsed) || parsed < 1) {
		throw new Error(`Expected a positive integer, received ${value}.`);
	}
	return parsed;
}

function optionValue(args: string[], name: string): string | undefined {
	const index = args.indexOf(name);
	return index === -1 ? undefined : args[index + 1];
}

function exactRegistryVersionUrl(contract: RegistryContract): URL {
	return new URL(
		`${REGISTRY_API_URL}/${encodeURIComponent(contract.mcpName)}/versions/${encodeURIComponent(contract.version)}`,
	);
}

const main = Effect.gen(function* () {
	const [command = "local", ...args] = process.argv.slice(2);
	const packageRoot = process.cwd();
	const contract = yield* readContract(packageRoot);
	if (command === "local") {
		process.stdout.write(
			`Local MCP Registry contract is aligned at ${contract.mcpName}@${contract.version}.\n`,
		);
		return;
	}

	const attempts = parsePositiveInteger(optionValue(args, "--attempts"), 1);
	const delayMs = parsePositiveInteger(optionValue(args, "--delay-ms"), 5000);
	if (command === "npm") {
		const packagePath = encodeURIComponent(contract.packageName);
		const versionPath = encodeURIComponent(contract.version);
		yield* waitForContractEffect({
			attempts,
			check: Effect.gen(function* () {
				const metadata = yield* fetchJson(
					`https://registry.npmjs.org/${packagePath}/${versionPath}`,
				);
				yield* Effect.try({
					try: () => validateNpmMetadata(contract, metadata),
					catch: (cause) => cause,
				});
			}),
			delayMs,
		});
		process.stdout.write(
			`npm exposes ${contract.packageName}@${contract.version} with the expected MCP name.\n`,
		);
		return;
	}
	if (command === "registry-presence") {
		const response = yield* Effect.tryPromise({
			try: () =>
				fetch(exactRegistryVersionUrl(contract), {
					headers: { accept: "application/json" },
					redirect: "error",
				}),
			catch: (cause) => cause,
		});
		const presence = yield* inspectRegistryVersionResponseEffect(
			contract,
			response,
		);
		process.stdout.write(`${presence}\n`);
		return;
	}
	if (command === "registry") {
		const registryUrl = new URL(REGISTRY_API_URL);
		registryUrl.searchParams.set("search", contract.mcpName);
		yield* waitForContractEffect({
			attempts,
			check: Effect.gen(function* () {
				const response = yield* fetchJson(registryUrl);
				yield* Effect.try({
					try: () => validateRegistryResponse(contract, response),
					catch: (cause) => cause,
				});
			}),
			delayMs,
		});
		process.stdout.write(
			`Official MCP Registry exposes ${contract.mcpName}@${contract.version} with exact release metadata.\n`,
		);
		return;
	}
	return yield* Effect.fail(
		new Error(
			`Unknown command ${command}. Use local, npm, registry-presence, or registry.`,
		),
	);
});

if (import.meta.main) {
	await runMcpHostEffect(main);
}
