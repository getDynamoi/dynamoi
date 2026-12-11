import { App } from "@modelcontextprotocol/ext-apps";
import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Schema from "effect/Schema";
import { failureText } from "../../failure-text.js";

class WorkspaceSdkError extends Schema.TaggedError<
	WorkspaceSdkError,
	{ readonly brand: unique symbol }
>()("WorkspaceSdkError", { cause: Schema.Unknown }) {
	override get message() {
		return `Workspace host call failed: ${failureText(this.cause)}`;
	}
}

type WorkspaceSdk = Pick<
	App,
	| "addEventListener"
	| "callServerTool"
	| "close"
	| "connect"
	| "getHostCapabilities"
	| "getHostContext"
	| "onteardown"
	| "openLink"
	| "removeEventListener"
	| "setupSizeChangedNotifications"
	| "updateModelContext"
>;

export class WorkspaceApp extends Context.Service<WorkspaceApp, WorkspaceSdk>()(
	"@dynamoi/mcp/server/workspace/sdk/WorkspaceApp",
) {}

export const workspaceAppLayer = Layer.sync(
	WorkspaceApp,
	() =>
		new App(
			{ name: "Dynamoi Artist Workspace", version: "1.0.0" },
			{},
			{ autoResize: false },
		),
);

const sdkError = (cause: unknown) => new WorkspaceSdkError({ cause });

export const connectWorkspaceApp = (app: WorkspaceSdk) =>
	Effect.tryPromise({
		catch: sdkError,
		try: (signal) => app.connect(undefined, { timeout: 3000, signal }),
	});

export const closeWorkspaceApp = (app: WorkspaceSdk) =>
	Effect.tryPromise({ catch: sdkError, try: () => app.close() });

export const callWorkspaceServerTool = (
	app: WorkspaceSdk,
	params: Parameters<App["callServerTool"]>[0],
) =>
	Effect.tryPromise({
		catch: sdkError,
		try: (signal) => app.callServerTool(params, { signal }),
	});

export const updateWorkspaceModelContext = (
	app: WorkspaceSdk,
	params: Parameters<App["updateModelContext"]>[0],
) =>
	Effect.tryPromise({
		catch: sdkError,
		try: (signal) => app.updateModelContext(params, { signal }),
	});

export const openWorkspaceLink = (
	app: WorkspaceSdk,
	params: Parameters<App["openLink"]>[0],
) =>
	Effect.tryPromise({
		catch: sdkError,
		try: (signal) => app.openLink(params, { signal }),
	});
