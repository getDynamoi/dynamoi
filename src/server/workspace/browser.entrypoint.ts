import { applyHostStyleVariables } from "@modelcontextprotocol/ext-apps";
import type * as Cause from "effect/Cause";
import * as Console from "effect/Console";
import * as Effect from "effect/Effect";
import * as Exit from "effect/Exit";
import * as Fiber from "effect/Fiber";
import * as Queue from "effect/Queue";
import * as Schema from "effect/Schema";
import * as Scope from "effect/Scope";
import { closeWorkspaceApp, connectWorkspaceApp } from "./sdk.adapter";
import { WorkspaceApp, workspaceAppLayer } from "./sdk";
import {
	type ContextCommand,
	createWorkspaceView,
	type WorkspaceAction,
} from "./view";

class WorkspaceStartupError extends Schema.TaggedError<
	WorkspaceStartupError,
	{ readonly brand: unique symbol }
>()("WorkspaceStartupError", { message: Schema.String }) {}

function runWorkspaceHost() {
	const session = Effect.gen(function* () {
		const root = document.getElementById("content");
		const status = document.getElementById("connection");
		if (!root || !status) {
			return yield* new WorkspaceStartupError({
				message: root
					? "Workspace connection status is missing."
					: "Workspace content is missing.",
			});
		}
		const app = yield* WorkspaceApp;
		const events = yield* Queue.unbounded<
			WorkspaceAction | "connect-failed" | "teardown" | "pagehide"
		>();
		const contextQueue = yield* Queue.unbounded<ContextCommand, Cause.Done>();
		let disposed = false;
		const dispatch = (action: WorkspaceAction) => {
			if (!disposed) {
				Queue.offerUnsafe(events, action);
			}
		};
		const view = createWorkspaceView(root, status, contextQueue, dispatch);
		if (window.parent === window) {
			view.unsupported();
			return;
		}
		const reads = yield* Scope.fork(yield* Effect.scope);
		const writer = yield* Effect.forkScoped(
			Effect.forever(
				Queue.take(contextQueue).pipe(Effect.flatMap(view.writeContext)),
				// The writer stops when the context queue ends or the host stops accepting context.
			).pipe(Effect.ignore),
			{ startImmediately: true },
		);
		let stopResize: (() => void) | undefined;
		let closed = false;
		const close = Effect.fn("Workspace.close")(function* () {
			if (!closed) {
				closed = true;
				yield* closeWorkspaceApp(app).pipe(
					Effect.catch((error) =>
						Console.error(
							"Workspace host could not close the connection",
							error.cause,
						),
					),
				);
			}
		});
		const hostContext = Effect.fn("Workspace.applyHostContext")(function* (
			context: Record<string, unknown>,
			hydration = false,
		) {
			const styles = context.styles as
				| { variables?: Parameters<typeof applyHostStyleVariables>[0] }
				| undefined;
			if (styles?.variables) {
				applyHostStyleVariables(styles.variables);
			}
			yield* view.hostContext(context, hydration);
		});
		const onResult = (result: unknown) => dispatch(view.initial(result));
		const onCancel = () => dispatch(Effect.sync(view.unsupported));
		const onContext = (context: Record<string, unknown>) =>
			dispatch(hostContext(context));
		const dispose = () => {
			if (!disposed) {
				disposed = true;
				stopResize?.();
				view.dispose();
				app.removeEventListener("toolresult", onResult);
				app.removeEventListener("toolcancelled", onCancel);
				app.removeEventListener("hostcontextchanged", onContext);
				Queue.endUnsafe(contextQueue);
			}
		};
		const onPageHide = () => {
			dispose();
			Queue.offerUnsafe(events, "pagehide");
		};
		app.addEventListener("toolresult", onResult);
		app.addEventListener("toolcancelled", onCancel);
		app.addEventListener("hostcontextchanged", onContext);
		app.onteardown = () => {
			dispose();
			Queue.offerUnsafe(events, "teardown");
			return {};
		};
		window.addEventListener("pagehide", onPageHide, { once: true });
		yield* Effect.addFinalizer(() =>
			Effect.sync(() => {
				dispose();
				app.onteardown = undefined;
				window.removeEventListener("pagehide", onPageHide);
			}),
		);
		const hydrate = Effect.fn("Workspace.hydrate")(function* (
			context: ReturnType<typeof app.getHostContext>,
			caps: ReturnType<typeof app.getHostCapabilities>,
		) {
			stopResize = app.setupSizeChangedNotifications();
			yield* hostContext(context ?? {}, true);
			yield* view.setConnected(
				Boolean(caps?.serverTools),
				Boolean(caps?.updateModelContext?.text),
				Boolean(caps?.openLinks),
			);
		});
		const diagnostics = yield* Console.Console;
		yield* Effect.forkIn(
			connectWorkspaceApp(app).pipe(
				Effect.match({
					onFailure: (error) => {
						diagnostics.error("Workspace host could not connect", error.cause);
						Queue.offerUnsafe(events, "connect-failed");
					},
					// Tool results can arrive before the handshake reply. Apply the
					// capability snapshot in the same event order as those results.
					onSuccess: () =>
						dispatch(hydrate(app.getHostContext(), app.getHostCapabilities())),
				}),
			),
			reads,
			{ startImmediately: true },
		);
		while (true) {
			const event = yield* Queue.take(events);
			if (event === "pagehide") {
				yield* Scope.close(reads, Exit.void);
				yield* close();
				yield* Fiber.join(writer);
				return;
			}
			if (event === "connect-failed") {
				if (!disposed) {
					view.unsupported();
				}
				yield* close();
			} else if (event === "teardown") {
				// The transport stays alive for accepted context clears and the SDK reply.
				yield* Scope.close(reads, Exit.void);
			} else if (!disposed) {
				yield* Effect.forkIn(event, reads, { startImmediately: true });
			}
		}
	});
	Effect.runFork(
		Effect.scoped(session).pipe(
			Effect.provide(workspaceAppLayer),
			Effect.catch((error) => Console.error(error.message)),
		),
	);
}

runWorkspaceHost();
