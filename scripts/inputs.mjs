// Public SDK input policy. Approved SDK source and installed dependencies are trusted;
// filenames/content heuristics are not a substitute for reviewing that public source.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
const resolveModule = createRequire(import.meta.url);
const core = new Set(
	JSON.parse(
		execFileSync(
			"node",
			["-p", "JSON.stringify(require('node:module').builtinModules)"],
			{ stdio: ["ignore", "pipe", "pipe"] },
		),
	),
);
const isBuiltin = (name) =>
	core.has(name) || (name.startsWith("node:") && core.has(name.slice(5)));
const root = fs.realpathSync(path.resolve(import.meta.dirname, ".."));
const src = path.join(root, "src");
const metadata = JSON.parse(
	fs.readFileSync(path.join(root, "package.json"), "utf8"),
);
const inside = (base, file) => file.startsWith(`${base}${path.sep}`);
const fail = () => {
	throw new Error("Unapproved SDK input or package inventory");
};
const digest = (text) => createHash("sha256").update(text).digest("hex");
// TS7's API client needs Node: only the type program below loads it.
const isResolveFallbackError = (cause) =>
	typeof cause === "object" &&
	cause !== null &&
	"code" in cause &&
	(cause.code === "MODULE_NOT_FOUND" ||
		cause.code === "ERR_MODULE_NOT_FOUND" ||
		cause.code === "ERR_PACKAGE_PATH_NOT_EXPORTED");
function packageRoot(name, from) {
	let file;
	try {
		file = resolveModule.resolve(`${name}/package.json`, { paths: [from] });
	} catch (cause) {
		if (!isResolveFallbackError(cause)) throw cause;
		file = Bun.resolveSync(name, from);
	}
	for (
		let dir = path.dirname(fs.realpathSync(file));
		;
		dir = path.dirname(dir)
	) {
		const manifest = path.join(dir, "package.json");
		if (
			fs.existsSync(manifest) &&
			JSON.parse(fs.readFileSync(manifest, "utf8")).name === name
		)
			return dir;
		if (path.dirname(dir) === dir) fail();
	}
}
function dependencies(names) {
	const roots = new Set();
	function add(name, from) {
		const dir = packageRoot(name, from);
		if (roots.has(dir)) return;
		if (!dir.split(path.sep).includes("node_modules")) fail();
		roots.add(dir);
		const pkg = JSON.parse(
			fs.readFileSync(path.join(dir, "package.json"), "utf8"),
		);
		for (const dependency of Object.keys({
			...pkg.dependencies,
			...pkg.peerDependencies,
		})) {
			if (
				pkg.peerDependenciesMeta?.[dependency]?.optional &&
				!pkg.dependencies?.[dependency]
			)
				continue;
			add(dependency, dir);
		}
		for (const dependency of Object.keys(pkg.optionalDependencies || {})) {
			try {
				packageRoot(dependency, dir);
			} catch (cause) {
				if (!isResolveFallbackError(cause)) throw cause;
				continue;
			}
			add(dependency, dir);
		}
	}
	for (const name of names) {
		if (!metadata.dependencies?.[name] && !metadata.devDependencies?.[name])
			fail();
		add(name, root);
	}
	return roots;
}
const runtime = Object.keys(metadata.dependencies || {});
const publicDependency = (specifier, names = runtime) =>
	!/[\\%?#]/.test(specifier) &&
	!specifier
		.split("/")
		.some((part) => !part || part === "." || part === "..") &&
	names.some((name) => specifier === name || specifier.startsWith(`${name}/`));
const publicRoots = Object.values(metadata.exports).map((target) => {
	if (
		Object.keys(target).sort().join() !== "default,import,types" ||
		target.default !== target.import ||
		!/^\.\/dist\/[\w/-]+\.js$/.test(target.import) ||
		target.types !== target.import.replace(/\.js$/, ".d.ts")
	)
		fail();
	return path.join(src, target.import.slice(7).replace(/\.js$/, ".ts"));
});
if (
	metadata.main !== metadata.exports["."].import ||
	metadata.types !== metadata.exports["."].types ||
	metadata.bundledDependencies ||
	metadata.bundleDependencies
)
	fail();
const allowedInputs = (browser, typeInputs) =>
	dependencies(
		browser
			? [
					"@modelcontextprotocol/ext-apps",
					"effect",
					...(typeInputs ? [...runtime, "@types/node"] : []),
				]
			: [...runtime, "@types/node"],
	);
// `compilerLib` is TS7's bundled lib directory; only the type program reads it.
function rules(allowed, browser, compilerLib) {
	function owner(file) {
		return [...allowed].find(
			(dir) =>
				inside(dir, file) &&
				!path.relative(dir, file).split(path.sep).includes("node_modules"),
		);
	}
	function identity(file) {
		if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return;
		const canonical = fs.realpathSync(file);
		if (
			(inside(src, file) && !inside(src, canonical)) ||
			[file, canonical].some(
				(name) =>
					inside(src, name) &&
					path.relative(src, name).split(path.sep).includes("node_modules"),
			)
		)
			return;
		const publicSource =
			inside(src, canonical) &&
			/\.ts$/.test(canonical) &&
			!/(?:__tests__|\.(?:test|spec|test-support)\.)/.test(canonical);
		if (
			!/\.(?:[cm]?[jt]s|json)$/.test(canonical) ||
			(!publicSource &&
				!owner(canonical) &&
				!(
					compilerLib &&
					inside(compilerLib, canonical) &&
					/\/lib[^/]*\.d\.ts$/.test(canonical)
				) &&
				canonical !== path.join(root, "package.json"))
		)
			return;
		return { canonical, publicSource };
	}
	function edge(specifier, importer) {
		if (specifier.startsWith(".")) {
			const target = path.resolve(path.dirname(importer), specifier);
			if (
				inside(src, importer)
					? !inside(src, target)
					: !inside(owner(importer) || "!", target)
			)
				fail();
		} else if (
			!isBuiltin(specifier) &&
			!publicDependency(specifier) &&
			!(
				browser &&
				publicDependency(specifier, ["@modelcontextprotocol/ext-apps"])
			)
		)
			fail();
	}
	return { owner, identity, edge };
}
// Bundles load only public source whose bytes the TS7 type program audited.
function policy(browser, audit) {
	const allowed = allowedInputs(browser, false);
	const { owner, identity, edge } = rules(allowed, browser);
	function read(file) {
		const input = identity(file);
		if (!input) {
			if (path.basename(file) === "package.json" || !fs.existsSync(file))
				return undefined;
			fail();
		}
		const text = fs.readFileSync(input.canonical, "utf8");
		if (input.publicSource && audit.sources[input.canonical] !== digest(text))
			fail();
		return text;
	}
	const plugin = {
		name: "public-sdk-inputs",
		setup(build) {
			build.onResolve({ filter: /.*/ }, (args) => {
				if (!args.importer || args.importer === "runtime") return;
				if (inside(src, fs.realpathSync(args.importer)))
					edge(args.path, args.importer);
				if (!browser && (isBuiltin(args.path) || publicDependency(args.path)))
					return { path: args.path, external: true };
				if (isBuiltin(args.path)) fail();
				if (args.path.startsWith(".")) {
					const resolved = fs.realpathSync(
						Bun.resolveSync(args.path, path.dirname(args.importer)),
					);
					if (
						inside(src, args.importer)
							? !inside(src, resolved)
							: !inside(owner(fs.realpathSync(args.importer)) || "!", resolved)
					)
						fail();
				} else {
					const name = args.path.startsWith("@")
						? args.path.split("/").slice(0, 2).join("/")
						: args.path.split("/")[0];
					if (!allowed.has(packageRoot(name, path.dirname(args.importer))))
						fail();
				}
			});
			build.onLoad({ filter: /.*/ }, (args) => ({
				contents: read(args.path),
				loader: args.path.endsWith(".json")
					? "json"
					: /\.[cm]?ts$/.test(args.path)
						? "ts"
						: "js",
			}));
		},
	};
	return { plugin };
}
const workspaceEntry = path.join(src, "server/workspace/browser.entrypoint.ts");
// TS7 has no host-controlled emit, and its API client needs Node: this file runs
// itself under Node to check the program through the policy's file callbacks, and
// TS7's CLI then emits declarations only if it reads exactly that program.
function typecheck(roots, browser = false, outdir) {
	return JSON.parse(
		execFileSync("node", [import.meta.filename], {
			cwd: root,
			input: JSON.stringify({
				allowed: [...allowedInputs(browser, true)],
				browser,
				outdir,
				roots,
			}),
			maxBuffer: 1 << 26,
			stdio: ["pipe", "pipe", "inherit"],
		}),
	);
}
function typeProgram({ allowed, browser, outdir, roots }) {
	const { API } = resolveModule("typescript/sync");
	const { SyntaxKind, getLeadingCommentRanges, getTrailingCommentRanges } =
		resolveModule("typescript/ast");
	const { serverFS } = resolveModule("typescript/fs");
	const exe = resolveModule(
		path.join(
			path.dirname(
				resolveModule.resolve("typescript/package.json", { paths: [root] }),
			),
			"lib/getExePath.js",
		),
	).default({
		fs,
		module: resolveModule("node:module"),
		path,
		url: resolveModule("node:url"),
	});
	const { identity, edge } = rules(
		new Set(allowed),
		browser,
		path.dirname(exe),
	);
	// These are the only two checked-in configs admitted to the standalone build.
	// The preset contributes diagnostics only, never paths or source inputs.
	const baseConfig = path.join(root, "tsconfig.json");
	const preset = "./tsconfig.effect-strict-rules.json";
	const rulesConfig = path.join(root, preset);
	function readConfig(file) {
		if (!fs.lstatSync(file).isFile()) fail();
		// Both configs are JSON with optional full-line comments.
		return JSON.parse(
			fs.readFileSync(file, "utf8").replace(/^[ \t]*\/\/.*$/gmu, ""),
		);
	}
	const settings = readConfig(rulesConfig);
	if (
		readConfig(baseConfig).extends !== preset ||
		Object.keys(settings).length !== 1 ||
		Object.keys(settings.compilerOptions).length !== 1 ||
		!Array.isArray(settings.compilerOptions.plugins)
	)
		fail();
	const staging = fs.mkdtempSync(path.join(root, ".mcp-build-types-"));
	const config = path.join(staging, "tsconfig.json");
	fs.writeFileSync(
		config,
		JSON.stringify({
			extends: "../tsconfig.json",
			compilerOptions: {
				declaration: true,
				emitDeclarationOnly: true,
				sourceMap: false,
				declarationMap: false,
				rootDir: src,
				outDir: outdir || path.join(staging, "out"),
				noEmit: false,
				incremental: false,
				noEmitOnError: true,
			},
			files: roots,
			include: [],
		}),
	);
	let rejected = false;
	const served = new Map();
	const policed = (file) =>
		file !== config && file !== baseConfig && file !== rulesConfig;
	const api = new API({
		cwd: root,
		fs: {
			readFile(file) {
				if (!policed(file)) return serverFS.useOS;
				const input = identity(file);
				if (input) {
					const text = fs.readFileSync(input.canonical, "utf8");
					served.set(input.canonical, digest(text));
					return text;
				}
				if (path.basename(file) !== "package.json" && fs.existsSync(file))
					rejected = true;
				return undefined;
			},
			fileExists: (file) => (policed(file) ? !!identity(file) : serverFS.useOS),
			directoryExists: serverFS.useOS,
			getAccessibleEntries: serverFS.useOS,
			realpath: serverFS.useOS,
			stat: serverFS.useOS,
			writeFile: serverFS.useOS,
			removeFile: serverFS.useOS,
		},
	});
	try {
		const program = api
			.createSnapshot({ openProjects: [config] })
			.getConfiguredProject(config).program;
		const files = program.getSourceFileNames();
		if (
			rejected ||
			program.getConfigFileParsingDiagnostics().length ||
			program.getProgramDiagnostics().length ||
			program.getGlobalDiagnostics().length ||
			program.getSyntacticDiagnostics().length ||
			program.getSemanticDiagnostics().length ||
			program.getDeclarationDiagnostics().length
		)
			fail();
		const sources = {};
		for (const file of files) {
			const input = identity(file);
			if (!input) fail();
			if (!input.publicSource) continue;
			const ast = program.getSourceFile(file);
			const { text } = ast;
			if (
				ast.referencedFiles.length ||
				ast.typeReferenceDirectives.length ||
				ast.libReferenceDirectives.length
			)
				fail();
			function visit(node) {
				if (
					node.attributes ||
					node.kind === SyntaxKind.ImportEqualsDeclaration ||
					(node.kind === SyntaxKind.Identifier && node.text === "require")
				)
					fail();
				for (const comment of [
					...(getLeadingCommentRanges(text, node.pos) || []),
					...(getTrailingCommentRanges(text, node.end) || []),
				]) {
					if (
						/[#@]\s*sourceMappingURL\s*=/.test(
							text.slice(comment.pos, comment.end),
						)
					)
						fail();
				}
				const literal =
					node.moduleSpecifier ||
					(node.kind === SyntaxKind.ImportType
						? node.argument.literal
						: undefined);
				if (literal) edge(literal.text, input.canonical);
				if (
					node.kind === SyntaxKind.CallExpression &&
					node.expression.kind === SyntaxKind.ImportKeyword
				) {
					if (
						node.arguments.length !== 1 ||
						node.arguments[0].kind !== SyntaxKind.StringLiteral
					)
						fail();
					edge(node.arguments[0].text, input.canonical);
				}
				node.forEachChild(visit);
			}
			visit(ast);
			// The bundler must load the exact bytes audited here (TS7's AST drops a BOM).
			if (!served.has(input.canonical)) fail();
			sources[input.canonical] = served.get(input.canonical);
		}
		// The CLI reads the real file system: it must load exactly the audited program,
		// and, as TS6's resolveModuleNames did, resolve every module and type reference
		// (diagnostics alone can be suppressed), except builtins @types/node declares.
		const listed = [];
		let resolving;
		for (const line of execFileSync(
			exe,
			["-p", config, "--listFiles", "--traceResolution"],
			{
				cwd: root,
				encoding: "utf8",
				maxBuffer: 1 << 28,
				stdio: ["ignore", "pipe", "inherit"],
			},
		).split("\n")) {
			const start =
				/^======== Resolving module '(.+)' from '(.+)'\. ========$/.exec(line);
			if (start) resolving = { name: start[1], from: start[2] };
			const missed =
				/^======== Module name '(.+)' was not resolved\. ========$/.exec(line);
			if (
				missed &&
				!isBuiltin(missed[1]) &&
				!(
					(missed[1].startsWith("node:") || missed[1] === "stream/iter") &&
					resolving?.name === missed[1] &&
					inside(packageRoot("@types/node", root), resolving.from)
				)
			)
				fail();
			if (/^======== Type reference directive .* was not resolved/.test(line))
				fail();
			if (line.startsWith(path.sep) && !line.includes("========"))
				listed.push(line);
		}
		if (listed.sort().join("\n") !== [...files].sort().join("\n")) fail();
		return { sources, files };
	} finally {
		api.close();
		fs.rmSync(staging, { force: true, recursive: true });
	}
}
// Emitted declarations may import only retained declarations and public packages.
function auditDeclarations(outdir, files) {
	const { API } = resolveModule("typescript/sync");
	const { SyntaxKind } = resolveModule("typescript/ast");
	const expected = new Set(
		files
			.filter((file) => inside(src, file))
			.map((file) => path.relative(src, file).replace(/\.ts$/, ".d.ts")),
	);
	const config = path.join(outdir, "declarations.tsconfig.json");
	fs.writeFileSync(
		config,
		JSON.stringify({
			compilerOptions: {
				noEmit: true,
				noLib: true,
				noResolve: true,
				types: [],
			},
			files: [...expected].map((file) => path.join(outdir, file)),
		}),
	);
	const api = new API({ cwd: outdir });
	const imports = new Map();
	try {
		const program = api
			.createSnapshot({ openProjects: [config] })
			.getConfiguredProject(config).program;
		for (const file of expected) {
			const ast = program.getSourceFile(path.join(outdir, file));
			if (
				!ast ||
				ast.referencedFiles.length ||
				ast.typeReferenceDirectives.length
			)
				fail();
			const found = [];
			(function visit(node) {
				const literal =
					node.moduleSpecifier ||
					(node.kind === SyntaxKind.ImportType
						? node.argument.literal
						: undefined) ||
					(node.kind === SyntaxKind.ExternalModuleReference
						? node.expression
						: undefined) ||
					// As in TS6, `declare module "x"` is an edge (an augmentation) only in a
					// module file; in a script it declares an ambient module and imports nothing.
					(node.kind === SyntaxKind.ModuleDeclaration &&
					node.name.kind === SyntaxKind.StringLiteral &&
					ast.externalModuleIndicator
						? node.name
						: undefined) ||
					(node.kind === SyntaxKind.CallExpression &&
					node.expression.kind === SyntaxKind.ImportKeyword
						? node.arguments[0]
						: undefined);
				if (literal) {
					if (literal.kind !== SyntaxKind.StringLiteral) fail();
					found.push(literal.text);
				}
				node.forEachChild(visit);
			})(ast);
			imports.set(file, found);
		}
	} finally {
		api.close();
		fs.rmSync(config, { force: true });
	}
	const retained = new Set();
	function keep(file) {
		if (!expected.has(file)) fail();
		if (retained.has(file)) return;
		retained.add(file);
		for (const imported of imports.get(file)) {
			if (imported.startsWith(".")) {
				let target = path.posix
					.normalize(path.posix.join(path.posix.dirname(file), imported))
					.replace(/\.js$/, "");
				target = expected.has(`${target}.d.ts`)
					? `${target}.d.ts`
					: `${target}/index.d.ts`;
				keep(target);
			} else if (!publicDependency(imported) && !isBuiltin(imported)) fail();
		}
	}
	for (const entry of publicRoots)
		keep(path.relative(src, entry).replace(/\.ts$/, ".d.ts"));
	for (const file of expected)
		if (!retained.has(file)) fs.rmSync(path.join(outdir, file));
	return [...retained];
}
const checkWorkspace = () => typecheck([workspaceEntry], true);
// One TS7 pass for the package: audited sources for the bundles, retained declarations.
const checkSdk = (outdir) => typecheck(publicRoots, false, outdir);
function packageInventory(outdir, expected) {
	const temporary = fs.mkdtempSync(path.join(tmpdir(), "sdk-pack-"));
	try {
		const copy = path.join(temporary, "package");
		fs.cpSync(root, copy, {
			recursive: true,
			filter: (file) =>
				!["node_modules", ".git"].includes(path.basename(file)) &&
				!path.basename(file).startsWith(".mcp-build-"),
		});
		fs.rmSync(path.join(copy, "dist"), { recursive: true, force: true });
		fs.cpSync(outdir, path.join(copy, "dist"), { recursive: true });
		const pack = Bun.spawnSync(
			[
				"npm",
				"pack",
				"--dry-run",
				"--json",
				"--ignore-scripts",
				"--cache",
				path.join(temporary, "cache"),
			],
			{ cwd: copy, stdin: "ignore" },
		);
		if (pack.exitCode !== 0) fail();
		const result = JSON.parse(pack.stdout.toString());
		const packs = Array.isArray(result)
			? result
			: result && typeof result === "object"
				? Object.values(result)
				: [];
		const wanted = ["package.json", ...metadata.files];
		if (
			packs.length !== 1 ||
			!Array.isArray(packs[0]?.files) ||
			packs[0].files
				.map((file) => file.path)
				.sort()
				.join() !== wanted.sort().join()
		)
			fail();
		for (const file of wanted.filter((file) => !file.startsWith("dist/"))) {
			if (
				!fs.lstatSync(path.join(root, file)).isFile() ||
				/sourcesContent|sourceMappingURL\s*=|repo:brain\x40/.test(
					fs.readFileSync(path.join(root, file), "utf8"),
				)
			)
				fail();
		}
		inventory(path.join(copy, "dist"), expected);
	} finally {
		fs.rmSync(temporary, { recursive: true, force: true });
	}
}
function inventory(dir, expected) {
	if (!fs.lstatSync(dir).isDirectory()) fail();
	const found = [];
	function walk(base) {
		for (const item of fs.readdirSync(base, { withFileTypes: true })) {
			const file = path.join(base, item.name);
			if (item.isDirectory()) walk(file);
			else {
				const name = path.relative(dir, file);
				if (
					!item.isFile() ||
					!expected.includes(name) ||
					/sourcesContent|sourceMappingURL\s*=|repo:brain\x40/.test(
						fs.readFileSync(file, "utf8"),
					)
				)
					fail();
				found.push(name);
			}
		}
	}
	walk(dir);
	if (found.sort().join() !== [...expected].sort().join()) fail();
}
// Repository freshness metadata is private; standalone SDK builds have no bun.lock.
// Keep the UTF-8 byte stream identical to scripts/setup/worktree-runtime.ts mcpBuildSourceFingerprint.
function sourceFingerprint(worktreeRoot) {
	const inputs = [];
	function collect(dir) {
		for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
			const file = path.join(dir, entry.name);
			if (entry.isDirectory()) collect(file);
			else if (entry.isFile()) inputs.push(path.relative(worktreeRoot, file));
		}
	}
	try {
		collect(path.join(worktreeRoot, "packages/mcp/src"));
		inputs.push(
			"bun.lock",
			"packages/mcp/package.json",
			"packages/mcp/scripts/build.mjs",
			"packages/mcp/scripts/build-workspace.mjs",
			"packages/mcp/scripts/inputs.mjs",
			"packages/mcp/tsconfig.json",
		);
		inputs.sort((left, right) =>
			Buffer.compare(Buffer.from(left), Buffer.from(right)),
		);
		const hash = createHash("sha256");
		for (const input of inputs) {
			hash.update(input);
			hash.update("\0");
			hash.update(fs.readFileSync(path.join(worktreeRoot, input)));
			hash.update("\0");
		}
		return hash.digest("hex");
	} catch (error) {
		if (error.code === "ENOENT") return null;
		throw error;
	}
}
export {
	metadata,
	publicRoots,
	policy,
	checkWorkspace,
	checkSdk,
	inventory,
	packageInventory,
	sourceFingerprint,
	fail,
};
if (import.meta.main) {
	const request = JSON.parse(fs.readFileSync(0, "utf8"));
	const { sources, files } = typeProgram(request);
	process.stdout.write(
		JSON.stringify({
			sources,
			declarations: request.outdir && auditDeclarations(request.outdir, files),
		}),
	);
}
