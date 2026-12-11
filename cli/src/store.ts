import { Config, Context, Effect, Layer, Option, Schema } from "effect";
import { spawn } from "node:child_process";
import { chmod, mkdir, readFile, rm, writeFile } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { type CliError, fromError, parseJson } from "./errors.js";

export type Credentials = {
	accessToken: string;
	clientId: string;
	/** Epoch milliseconds. */
	expiresAt: number;
	refreshToken?: string;
	scope: string;
};

const SERVICE = "dynamoi-cli";
const ACCOUNT = "default";

/** Runs a keychain helper with the secret on stdin when its CLI allows it. */
const exec = Effect.fn("cli.keychainHelper")(function* (
	cmd: string,
	args: string[],
	stdin?: string,
) {
	const result = yield* Effect.callback<string | null>((resume) => {
		const child = spawn(cmd, args, { stdio: ["pipe", "pipe", "ignore"] });
		let out = "";
		let failed = false;
		const onData = (chunk: Buffer) => {
			out += chunk;
		};
		const onError = () => {
			failed = true;
		};
		const onStdinError = () => undefined;
		const onClose = (code: number | null) => {
			cleanup();
			resume(Effect.succeed(!failed && code === 0 ? out : null));
		};
		const cleanup = () => {
			child.stdout.off("data", onData);
			child.off("error", onError);
			child.off("close", onClose);
			child.stdin.off("error", onStdinError);
		};
		child.stdout.on("data", onData);
		child.on("error", onError);
		child.once("close", onClose);
		child.stdin.on("error", onStdinError);
		child.stdin.end(stdin);
		return Effect.callback<void>((done) => {
			child.once("close", () => done(Effect.void));
			child.kill("SIGKILL");
			child.stdout.destroy();
			child.stdin.destroy();
		});
	}).pipe(Effect.timeoutOption("5 seconds"));
	return Option.getOrNull(result);
});

const keychain =
	process.platform === "darwin"
		? {
				clear: () =>
					exec("security", [
						"delete-generic-password",
						"-s",
						SERVICE,
						"-a",
						ACCOUNT,
					]),
				read: () =>
					exec("security", [
						"find-generic-password",
						"-s",
						SERVICE,
						"-a",
						ACCOUNT,
						"-w",
					]),
				// `security` takes the secret only as an argument.
				write: (secret: string) =>
					exec("security", [
						"add-generic-password",
						"-U",
						"-s",
						SERVICE,
						"-a",
						ACCOUNT,
						"-w",
						secret,
					]),
			}
		: process.platform === "linux"
			? {
					clear: () =>
						exec("secret-tool", [
							"clear",
							"service",
							SERVICE,
							"account",
							ACCOUNT,
						]),
					read: () =>
						exec("secret-tool", [
							"lookup",
							"service",
							SERVICE,
							"account",
							ACCOUNT,
						]),
					write: (secret: string) =>
						exec(
							"secret-tool",
							[
								"store",
								"--label=Dynamoi CLI",
								"service",
								SERVICE,
								"account",
								ACCOUNT,
							],
							secret,
						),
				}
			: null;

const credentialsFile = Effect.fn("cli.credentialsFile")(function* () {
	const config = yield* Config.String("XDG_CONFIG_HOME").pipe(
		Config.withDefault(""),
	);
	return path.join(
		config || path.join(homedir(), ".config"),
		"dynamoi",
		"credentials.json",
	);
});

const hasCredentialKeys = Schema.is(
	Schema.Struct({ accessToken: Schema.String, clientId: Schema.String }),
);
const parse = Effect.fn("cli.parseCredentials")(function* (raw: string | null) {
	if (raw === null) return null;
	const value = yield* parseJson(raw).pipe(Effect.orElseSucceed(() => null));
	// Older stores only require these two string fields. Access and refresh
	// still handle missing or stale expiry and scope as before.
	return hasCredentialKeys(value) ? (value as Credentials) : null;
});

const fsWrite = (
	register: (done: (error: NodeJS.ErrnoException | null) => void) => void,
) =>
	Effect.callback<void, CliError>((resume) => {
		register((error) =>
			resume(error ? Effect.fail(fromError(error)) : Effect.void),
		);
	});

const remove = (file: string) =>
	fsWrite((done) => rm(file, { force: true }, done));

/** OS keychain first, then a 0600 file under the XDG config directory. */
const load = Effect.fn("cli.loadCredentials")(
	function* () {
		const fromKeychain = yield* parse(keychain ? yield* keychain.read() : null);
		if (fromKeychain) return fromKeychain;
		const file = yield* credentialsFile().pipe(Effect.mapError(fromError));
		const raw = yield* Effect.callback<string | null>((resume, signal) => {
			readFile(file, { encoding: "utf8", signal }, (error, text) =>
				resume(Effect.succeed(error ? null : text)),
			);
		});
		return yield* parse(raw);
	},
	Effect.orElseSucceed(() => null),
);

const save = Effect.fn("cli.saveCredentials")(function* (
	credentials: Credentials,
) {
	const secret = JSON.stringify(credentials);
	const keychainSaved = keychain && (yield* keychain.write(secret)) !== null;
	const file = yield* credentialsFile().pipe(Effect.mapError(fromError));
	if (keychainSaved) {
		yield* remove(file);
		return;
	}
	yield* Effect.gen(function* () {
		yield* fsWrite((done) =>
			mkdir(path.dirname(file), { mode: 0o700, recursive: true }, done),
		);
		yield* fsWrite((done) => writeFile(file, secret, { mode: 0o600 }, done));
		yield* fsWrite((done) => chmod(file, 0o600, done));
	}).pipe(Effect.uninterruptible);
});

const clear = Effect.fn("cli.clearCredentials")(function* () {
	if (keychain) yield* keychain.clear();
	const file = yield* credentialsFile().pipe(Effect.mapError(fromError));
	yield* remove(file).pipe(Effect.uninterruptible);
});

export class CredentialStore extends Context.Service<
	CredentialStore,
	{
		readonly load: Effect.Effect<Credentials | null>;
		readonly save: (credentials: Credentials) => Effect.Effect<void, CliError>;
		readonly clear: Effect.Effect<void, CliError>;
	}
>()("dynamoi/store/CredentialStore") {}

export const credentialStoreLayer = Layer.succeed(CredentialStore, {
	load: load(),
	save,
	clear: clear(),
});
