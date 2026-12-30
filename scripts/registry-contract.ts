import { readFileSync } from "node:fs";
import path from "node:path";
import { Duration, Effect, Schedule, Schema } from "effect";
import {
	FetchHttpClient,
	HttpClient,
	type HttpClientResponse,
} from "effect/http";
import { runMcpHostEffect } from "../src/server/effect-boundary.entrypoint";
import { failureText } from "../src/failure-text";

const EXPECTED_MCP_NAME = "io.github.getDynamoi/dynamoi";
const EXPECTED_PACKAGE_NAME = "@dynamoi/mcp";
const EXPECTED_REMOTE_URL = "https://dynamoi.com/mcp";
const REGISTRY_API_URL = "https://registry.modelcontextprotocol.io/v0/servers";

const JsonObjectSchema = Schema.Record(Schema.String, Schema.Unknown);
type JsonObject = typeof JsonObjectSchema.Type;

export type RegistryContract = {
	mcpName: string;
	packageName: string;
	server: JsonObject;
	version: string;
};

function asObject(value: unknown, label: string): JsonObject {
	if (!Schema.is(JsonObjectSchema)(value)) {
		throw new Error(`${label} must be a JSON object.`);
	}
	return value;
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
		return `{${Object.entries(asObject(value, "JSON value"))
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

class RegistryContractFailure extends Schema.TaggedError<
	RegistryContractFailure,
	{ readonly brand: unique symbol }
>()("RegistryContractFailure", {
	cause: Schema.Unknown,
	message: Schema.String,
}) {}

const registryFailure = (cause: unknown) =>
	new RegistryContractFailure({
		cause,
		message: failureText(cause),
	});

const readJson = Effect.fn("registry.readJson")(function* (file: string) {
	const text = yield* Effect.try({
		try: () => readFileSync(file, "utf8"),
		catch: registryFailure,
	});
	return yield* Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))(
		text,
	).pipe(Effect.mapError(registryFailure));
});

const readContract = Effect.fn("registry.readContract")(function* (
	packageRoot: string,
) {
	const packageJson = yield* readJson(path.join(packageRoot, "package.json"));
	const serverJson = yield* readJson(path.join(packageRoot, "server.json"));
	return yield* Effect.try({
		try: () => validateLocalContract(packageJson, serverJson),
		catch: registryFailure,
	});
});

const fetchResponse = Effect.fn("registry.fetchResponse")(function* (
	url: URL | string,
) {
	const client = yield* HttpClient.HttpClient;
	return yield* client
		.get(url, { headers: { accept: "application/json" } })
		.pipe(Effect.mapError(registryFailure));
});

const fetchJson = Effect.fn("registry.fetchJson")(function* (
	url: URL | string,
) {
	const response = yield* fetchResponse(url);
	if (response.status < 200 || response.status >= 300) {
		return yield* new RegistryContractFailure({
			cause: response.status,
			message: `GET ${url} returned HTTP ${response.status}.`,
		});
	}
	return yield* response.json.pipe(Effect.mapError(registryFailure));
});

const inspectRegistryVersionResponse = Effect.fn("registry.inspectVersion")(
	function* (
		contract: RegistryContract,
		response: HttpClientResponse.HttpClientResponse,
	) {
		if (response.status === 404) return "absent" as const;
		if (response.status < 200 || response.status >= 300) {
			return yield* new RegistryContractFailure({
				cause: response.status,
				message: `MCP Registry version lookup returned HTTP ${response.status}.`,
			});
		}
		const json = yield* response.json.pipe(Effect.mapError(registryFailure));
		yield* Effect.try({
			try: () => {
				const body = asObject(json, "MCP Registry version response");
				validateRegistryServer(
					contract,
					asObject(body.server, "MCP Registry version response.server"),
				);
			},
			catch: registryFailure,
		});
		return "current" as const;
	},
);

const waitForContract = Effect.fn("registry.waitForContract")(function* <R>({
	attempts,
	check,
	delayMs,
}: {
	attempts: number;
	check: Effect.Effect<void, RegistryContractFailure, R>;
	delayMs: number;
}) {
	if (!Number.isInteger(attempts) || attempts < 1) {
		return yield* new RegistryContractFailure({
			cause: attempts,
			message: "Retry attempts must be a positive integer.",
		});
	}
	if (!Number.isFinite(delayMs) || delayMs < 0) {
		return yield* new RegistryContractFailure({
			cause: delayMs,
			message: "Retry delay must be a non-negative number.",
		});
	}
	const policy = Schedule.recurs(attempts - 1).pipe(
		Schedule.modifyDelay(
			({
				attempt,
				input,
			}: Schedule.Metadata<number, RegistryContractFailure>) =>
				Effect.sync(() => {
					const boundedDelay = Math.min(delayMs * 2 ** (attempt - 1), 20_000);
					process.stderr.write(
						`Contract check ${attempt}/${attempts} failed: ${input.message}. Retrying in ${boundedDelay}ms.\n`,
					);
					return Duration.millis(boundedDelay);
				}),
		),
	);
	yield* check.pipe(Effect.retry(policy));
});

function parsePositiveInteger(
	value: string | undefined,
	fallback: number,
): number {
	if (value === undefined) return fallback;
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

const CommandSchema = Schema.Literals([
	"local",
	"npm",
	"registry-presence",
	"registry",
]);

const main = Effect.gen(function* () {
	const [rawCommand = "local", ...args] = process.argv.slice(2);
	const command = yield* Schema.decodeUnknownEffect(CommandSchema)(
		rawCommand,
	).pipe(
		Effect.mapError(
			() =>
				new RegistryContractFailure({
					cause: rawCommand,
					message: `Unknown command ${rawCommand}. Use local, npm, registry-presence, or registry.`,
				}),
		),
	);
	const contract = yield* readContract(process.cwd());
	if (command === "local") {
		process.stdout.write(
			`Local MCP Registry contract is aligned at ${contract.mcpName}@${contract.version}.\n`,
		);
		return;
	}
	const { attempts, delayMs } = yield* Effect.try({
		try: () => ({
			attempts: parsePositiveInteger(optionValue(args, "--attempts"), 1),
			delayMs: parsePositiveInteger(optionValue(args, "--delay-ms"), 5000),
		}),
		catch: registryFailure,
	});
	if (command === "npm") {
		yield* waitForContract({
			attempts,
			delayMs,
			check: Effect.gen(function* () {
				const metadata = yield* fetchJson(
					`https://registry.npmjs.org/${encodeURIComponent(contract.packageName)}/${encodeURIComponent(contract.version)}`,
				);
				yield* Effect.try({
					try: () => validateNpmMetadata(contract, metadata),
					catch: registryFailure,
				});
			}),
		});
		process.stdout.write(
			`npm exposes ${contract.packageName}@${contract.version} with the expected MCP name.\n`,
		);
		return;
	}
	if (command === "registry-presence") {
		const response = yield* fetchResponse(exactRegistryVersionUrl(contract));
		const presence = yield* inspectRegistryVersionResponse(contract, response);
		process.stdout.write(`${presence}\n`);
		return;
	}
	const registryUrl = new URL(REGISTRY_API_URL);
	registryUrl.searchParams.set("search", contract.mcpName);
	registryUrl.searchParams.set("version", contract.version);
	yield* waitForContract({
		attempts,
		delayMs,
		check: Effect.gen(function* () {
			const response = yield* fetchJson(registryUrl);
			yield* Effect.try({
				try: () => validateRegistryResponse(contract, response),
				catch: registryFailure,
			});
		}),
	});
	process.stdout.write(
		`Official MCP Registry exposes ${contract.mcpName}@${contract.version} with exact release metadata.\n`,
	);
});

if (import.meta.main) {
	await runMcpHostEffect(
		main.pipe(
			Effect.provide(FetchHttpClient.layer),
			Effect.provideService(FetchHttpClient.RequestInit, { redirect: "error" }),
		),
	);
}
