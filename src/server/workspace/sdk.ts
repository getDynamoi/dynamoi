import { App } from "@modelcontextprotocol/ext-apps";
import * as Context from "effect/Context";
import * as Layer from "effect/Layer";

import * as Schema from "effect/Schema";
import { failureText } from "../../failure-text.js";

export class WorkspaceSdkError extends Schema.TaggedError<
	WorkspaceSdkError,
	{ readonly brand: unique symbol }
>()("WorkspaceSdkError", { cause: Schema.Unknown }) {
	override get message() {
		return `Workspace host call failed: ${failureText(this.cause)}`;
	}
}

export type WorkspaceSdk = Pick<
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
