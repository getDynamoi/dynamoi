import type { App } from "@modelcontextprotocol/ext-apps";
import * as Effect from "effect/Effect";
import { type WorkspaceSdk, WorkspaceSdkError } from "./sdk";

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
