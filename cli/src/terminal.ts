import { Context, Effect, Layer } from "effect";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { type CliError, cliError, fromError } from "./errors.js";

export class Terminal extends Context.Service<
	Terminal,
	{
		readonly ask: (question: string) => Effect.Effect<string, CliError>;
		readonly err: (line: string) => Effect.Effect<void>;
		readonly isTty: boolean;
		readonly open: (url: string) => Effect.Effect<void>;
		readonly out: (line: string) => Effect.Effect<void>;
	}
>()("dynamoi/cli/Terminal") {}

const ask = (question: string) =>
	Effect.callback<string, CliError>((resume) => {
		const rl = createInterface({
			input: process.stdin,
			output: process.stderr,
		});
		const close = () => {
			rl.off("close", cancel);
			rl.off("SIGINT", cancel);
			rl.close();
		};
		const cancel = () => {
			close();
			resume(Effect.fail(cliError("Cancelled. Nothing was sent.")));
		};
		rl.once("close", cancel);
		rl.once("SIGINT", cancel);
		rl.question(question, (answer) => {
			close();
			resume(Effect.succeed(answer));
		});
		return Effect.sync(close);
	});

const open = (url: string) =>
	Effect.try({
		try: () => {
			const [cmd, args]: [string, string[]] =
				process.platform === "darwin"
					? ["open", [url]]
					: process.platform === "win32"
						? ["cmd", ["/c", "start", "", url.replaceAll("&", "^&")]]
						: ["xdg-open", [url]];
			const child = spawn(cmd, args, { detached: true, stdio: "ignore" });
			const onError = () => child.off("spawn", onSpawn);
			const onSpawn = () => child.off("error", onError);
			child.once("error", onError);
			child.once("spawn", onSpawn);
			child.unref();
		},
		catch: fromError,
	}).pipe(Effect.ignore);

export const terminalLayer = Layer.succeed(Terminal, {
	ask,
	err: (line) =>
		Effect.sync(() => {
			process.stderr.write(`${line}\n`);
		}),
	isTty: Boolean(process.stdin.isTTY && process.stderr.isTTY),
	open,
	out: (line) =>
		Effect.sync(() => {
			process.stdout.write(`${line}\n`);
		}),
});
