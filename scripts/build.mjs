import {
	existsSync,
	mkdtempSync,
	realpathSync,
	renameSync,
	rmSync,
	watch as watchFiles,
	writeFileSync,
} from "node:fs";
import path from "node:path";
import {
	metadata,
	publicRoots,
	policy,
	checkSdk,
	inventory,
	packageInventory,
	sourceFingerprint,
	fail,
} from "./inputs.mjs";
import { buildWorkspace } from "./build-workspace.mjs";

const packageRoot = realpathSync(path.resolve(import.meta.dirname, ".."));
const sourceRoot = path.join(packageRoot, "src");
const outputRoot = path.join(packageRoot, "dist");
const worktreeRoot = path.resolve(packageRoot, "../..");
const watch = process.argv.includes("--watch");

function replaceOutput(stagingRoot, nextOutputRoot) {
	const previousOutputRoot = path.join(stagingRoot, "previous");
	if (existsSync(outputRoot)) {
		renameSync(outputRoot, previousOutputRoot);
	}
	try {
		renameSync(nextOutputRoot, outputRoot);
	} catch (error) {
		if (existsSync(previousOutputRoot)) {
			renameSync(previousOutputRoot, outputRoot);
		}
		throw error;
	}
}

const catalogScopesEntry = path.join(sourceRoot, "auth/catalog-scopes.ts");

async function readCatalogScopes(outputRoot) {
	const entry = realpathSync(path.join(outputRoot, "index.js"));
	if (
		!/^\.mcp-build-[a-zA-Z0-9]+\/next\/index\.js$/u.test(
			path.relative(packageRoot, entry).split(path.sep).join("/"),
		)
	)
		throw new Error("Expected the staged SDK catalog inside this package.");
	const { getDynamoiToolDefinitions, DYNAMOI_MCP_TOOL_SCOPES } = await import(
		path.join(outputRoot, "index.js")
	);

	return Object.fromEntries(
		["directory", "full"].map((toolProfile) => [
			toolProfile,
			[
				...new Set(
					getDynamoiToolDefinitions({ toolProfile }).flatMap(
						({ name }) => DYNAMOI_MCP_TOOL_SCOPES[name] ?? ["dynamoi:read"],
					),
				),
			],
		]),
	);
}

async function build() {
	await buildWorkspace();
	const stamp = sourceFingerprint(worktreeRoot);
	const stagingRoot = mkdtempSync(path.join(packageRoot, ".mcp-build-"));
	const nextOutputRoot = path.join(stagingRoot, "next");
	const publicRootRealpaths = new Set(
		publicRoots.map((file) => realpathSync(file)),
	);
	function siblingPublicRootsPlugin(entry) {
		const entryReal = realpathSync(entry);
		const entryOutRel = path
			.relative(sourceRoot, entryReal)
			.replace(/\.ts$/, ".js")
			.split(path.sep)
			.join("/");
		const entryOutDir = path.posix.dirname(entryOutRel);
		return {
			name: "sibling-public-roots",
			setup(build) {
				build.onResolve({ filter: /^\./ }, (args) => {
					if (!args.importer || args.importer === "runtime") return;
					const resolved = realpathSync(
						Bun.resolveSync(args.path, path.dirname(args.importer)),
					);
					if (resolved === entryReal || !publicRootRealpaths.has(resolved)) {
						return;
					}
					const targetOutRel = path
						.relative(sourceRoot, resolved)
						.replace(/\.ts$/, ".js")
						.split(path.sep)
						.join("/");
					const relativeTarget = path.posix.relative(entryOutDir, targetOutRel);
					return {
						external: true,
						path: relativeTarget.startsWith(".")
							? relativeTarget
							: `./${relativeTarget}`,
					};
				});
			},
		};
	}
	try {
		// One TS7 pass checks the public program and emits its declarations; the
		// bundles then load only the source bytes that pass audited.
		let sdk;
		try {
			sdk = checkSdk(nextOutputRoot);
		} catch (error) {
			process.stderr.write(
				`${typeof error === "string" ? error : Bun.inspect(error, { colors: Bun.enableANSIColors })}\n`,
			);
			return false;
		}
		const sdkInputs = policy(false, sdk);
		const baseOptions = {
			define: {
				__DYNAMOI_MCP_VERSION__: JSON.stringify(metadata.version),
			},
			format: "esm",
			minify: false,
			outdir: nextOutputRoot,
			root: sourceRoot,
			sourcemap: "none",
			splitting: false,
			target: "node",
		};
		const builtOutputs = [];
		const regularEntries = publicRoots.filter(
			(file) => file !== catalogScopesEntry,
		);
		for (const entry of regularEntries) {
			const result = await Bun.build({
				...baseOptions,
				entrypoints: [entry],
				plugins: [sdkInputs.plugin, siblingPublicRootsPlugin(entry)],
			});
			if (!result.success) {
				for (const log of result.logs) {
					process.stderr.write(
						`${typeof log === "string" ? log : Bun.inspect(log, { colors: Bun.enableANSIColors })}\n`,
					);
				}
				return false;
			}
			builtOutputs.push(...result.outputs);
		}

		// Derive scope ceilings from the staged public catalog so watch rebuilds
		// also use fresh tool definitions and the SDK input policy runs first.
		const catalog = await Bun.build({
			...baseOptions,
			entrypoints: [catalogScopesEntry],
			plugins: [sdkInputs.plugin],
			define: {
				...baseOptions.define,
				__DYNAMOI_MCP_CATALOG_SCOPES__: JSON.stringify(
					await readCatalogScopes(nextOutputRoot),
				),
			},
		});
		if (!catalog.success) {
			for (const log of catalog.logs)
				process.stderr.write(
					`${typeof log === "string" ? log : Bun.inspect(log, { colors: Bun.enableANSIColors })}\n`,
				);
			return false;
		}

		try {
			const expected = [
				...publicRoots.map((file) =>
					path.relative(sourceRoot, file).replace(/\.ts$/, ".js"),
				),
				...sdk.declarations,
			];
			inventory(nextOutputRoot, expected);
			const docs = ["server.json", "README.md", "CHANGELOG.md", "LICENSE"];
			if (
				[...metadata.files].sort().join() !==
				[...docs, ...expected.map((file) => `dist/${file}`)].sort().join()
			)
				fail();
			packageInventory(nextOutputRoot, expected);
		} catch (error) {
			process.stderr.write(
				`${typeof error === "string" ? error : Bun.inspect(error, { colors: Bun.enableANSIColors })}\n`,
			);
			return false;
		}

		// Never certify a build whose inputs changed while it was running.
		if (stamp && stamp === sourceFingerprint(worktreeRoot)) {
			writeFileSync(path.join(nextOutputRoot, ".source-stamp"), `${stamp}\n`);
		}
		replaceOutput(stagingRoot, nextOutputRoot);
		process.stdout.write(
			`Built ${builtOutputs.length + catalog.outputs.length} JavaScript artifacts and declarations.\n`,
		);
		return true;
	} finally {
		rmSync(stagingRoot, { force: true, recursive: true });
	}
}

async function main() {
	if (!(await build()) && !watch) {
		process.exitCode = 1;
		return;
	}
	if (!watch) {
		return;
	}

	let activeBuild;
	let rebuildQueued = false;
	let rebuildTimer;

	const rebuild = async () => {
		if (activeBuild) {
			rebuildQueued = true;
			return;
		}
		activeBuild = (async () => {
			do {
				rebuildQueued = false;
				await build();
			} while (rebuildQueued);
		})();
		try {
			await activeBuild;
		} catch (error) {
			process.stderr.write(
				`${typeof error === "string" ? error : Bun.inspect(error, { colors: Bun.enableANSIColors })}\n`,
			);
		} finally {
			activeBuild = undefined;
		}
	};

	watchFiles(sourceRoot, { recursive: true }, () => {
		clearTimeout(rebuildTimer);
		rebuildTimer = setTimeout(() => {
			void rebuild();
		}, 50);
	});
	process.stdout.write("Watching packages/mcp/src for changes...\n");
}

main().catch((error) => {
	process.stderr.write(
		`${typeof error === "string" ? error : Bun.inspect(error, { colors: Bun.enableANSIColors })}\n`,
	);
	process.exitCode = 1;
});
