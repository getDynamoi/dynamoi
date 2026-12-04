import { Effect, Schema } from "effect";
import { lstatSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { cliError, fromError, parseJson } from "./errors.js";

export type LocalTarget = { endpoint: string; token: string };
const Preview = Schema.Struct({
	data: Schema.String,
	database: Schema.String,
	identity: Schema.String,
	links: Schema.Array(Schema.String),
	pid: Schema.Number,
	ports: Schema.Array(Schema.Number),
	state: Schema.String,
	surface: Schema.optionalKey(Schema.String),
});
const isPreview = Schema.is(Preview);
const hasPid = Schema.is(Schema.Struct({ pid: Schema.Number }));
const hasClones = Schema.is(
	Schema.Struct({
		clones: Schema.Record(Schema.String, Schema.Unknown),
	}),
);
const hasSource = Schema.is(Schema.Struct({ source: Schema.String }));

const readText = (file: string) =>
	Effect.try({ try: () => readFileSync(file, "utf8"), catch: fromError });

const previewEndpoint = Effect.fn("cli.previewEndpoint")(function* (
	manifest: typeof Preview.Type,
	source: string | undefined,
	identity: string,
) {
	if (
		manifest.state !== "ready" ||
		manifest.data !== "synthetic" ||
		manifest.surface === "public" ||
		!/^dynamoi_agent_[a-z0-9_]+$/.test(manifest.database) ||
		source !== "empty" ||
		!identity ||
		manifest.identity !== identity
	)
		return yield* cliError(
			"A live, ready, empty-clone synthetic preview is required.",
		);
	for (const value of manifest.links) {
		const u = yield* Effect.try({
			try: () => new URL(value),
			catch: fromError,
		});
		if (
			u.protocol === "http:" &&
			["127.0.0.1", "localhost"].includes(u.hostname) &&
			!u.username &&
			!u.password &&
			!u.search &&
			!u.hash &&
			u.pathname === "/" &&
			u.port === String(manifest.ports[0])
		) {
			u.pathname = "/mcp";
			return u.href;
		}
	}
	return yield* cliError(
		"Synthetic CLI requests require a loopback preview endpoint.",
	);
});

/** Explicit process-local targeting; never opens or changes the OAuth credential store. */
export const readLocalTarget = Effect.fn("cli.readLocalTarget")(function* (
	args: string[],
) {
	const flags = ["--preview-manifest", "--bearer-file"];
	if (!args.some((arg) => flags.includes(arg))) return { argv: args };
	if (
		args[0] !== flags[0] ||
		args[2] !== flags[1] ||
		!args[1] ||
		args[1].startsWith("--") ||
		!args[3] ||
		args[3].startsWith("--") ||
		args.slice(4).some((arg) => flags.includes(arg))
	)
		return yield* cliError(
			"Put --preview-manifest <run.json> --bearer-file <private-file> before the command.",
		);
	const argv = args.slice(4);
	if (["login", "logout", "whoami"].includes(argv[0] ?? ""))
		return yield* cliError(
			"Synthetic preview mode supports tool commands only; OAuth credentials are isolated.",
		);
	const { endpoint } = yield* readLocalPreview(args[1]);
	const bearerFile = args[3];
	const stat = yield* Effect.try({
		try: () => lstatSync(bearerFile),
		catch: fromError,
	});
	if (
		!stat.isFile() ||
		(stat.mode & 0o077) !== 0 ||
		stat.uid !== process.getuid?.() ||
		stat.size > 16384
	)
		return yield* cliError(
			"Bearer file must be a private, owned regular file (0600).",
		);
	const token = (yield* readText(bearerFile)).trim();
	if (!token || /\s/.test(token))
		return yield* cliError("Bearer file is empty or invalid.");
	return { argv, target: { endpoint, token } satisfies LocalTarget };
});

export const readLocalPreview = Effect.fn("cli.readLocalPreview")(function* (
	manifestPath: string,
) {
	const manifest = yield* parseJson(yield* readText(manifestPath));
	if (
		!hasPid(manifest) ||
		!Number.isSafeInteger(manifest.pid) ||
		manifest.pid <= 0
	) {
		return yield* cliError("Invalid preview owner.");
	}
	const stat = yield* readText(`/proc/${manifest.pid}/stat`);
	const identity = stat.slice(stat.lastIndexOf(") ") + 2).split(" ")[19] ?? "";
	const metadata = yield* parseJson(
		yield* readText(join(homedir(), ".cache/dynamoi/agent-db/metadata.json")),
	);
	if (!isPreview(manifest)) {
		return yield* cliError(
			"A live, ready, empty-clone synthetic preview is required.",
		);
	}
	const clone = hasClones(metadata)
		? metadata.clones[manifest.database]
		: undefined;
	const endpoint = yield* previewEndpoint(
		manifest,
		hasSource(clone) ? clone.source : undefined,
		identity,
	);
	return { manifest, endpoint };
});
