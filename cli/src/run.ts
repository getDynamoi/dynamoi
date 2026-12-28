import { Effect } from "effect";
import { cliError } from "./errors.js";
import { callTool, type Tool } from "./mcp.js";
import { Terminal } from "./terminal.js";
import { commandName, flagName, pendingConsent } from "./tools.js";

/** Consent must come from flags or interactive approval of the shown arguments. */
export const runTool = Effect.fn("cli.runTool")(function* (
	tool: Tool,
	args: Record<string, unknown>,
) {
	const io = yield* Terminal;
	const { askable, explicit } = pendingConsent(tool, args);
	if (explicit.length > 0 || (askable.length > 0 && !io.isTty)) {
		const flags = [...explicit, ...askable].map((p) => `--${flagName(p)}`);
		return yield* cliError(
			`${commandName(tool)} needs your explicit consent. Pass ${flags.join(", ")} yourself after reading \`dynamoi help ${commandName(tool)}\`.`,
		);
	}
	if (askable.length > 0) {
		yield* io.err(
			`${tool.description ?? commandName(tool)}\n\nArguments: ${JSON.stringify(args, (key, value: unknown) => (key === "base64" ? "[file contents hidden]" : value))}`,
		);
		const answer = yield* io.ask(
			`Confirm ${askable.join(", ")} and proceed? [y/N] `,
		);
		if (!/^y(es)?$/iu.test(answer.trim())) {
			return yield* cliError("Cancelled. Nothing was sent.");
		}
		for (const property of askable) {
			args[property] = true;
		}
	}
	return yield* callTool(tool.name, args);
});
