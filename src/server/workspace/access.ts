import * as Effect from "effect/Effect";
import * as Result from "effect/Result";
import {
	envelope,
	sdkReadError,
	unavailable,
	WorkspaceReadError,
} from "./boundary";
import { callWorkspaceServerTool } from "./sdk.adapter";
import { FAN_PREVIEW, object } from "./data";
import { WorkspaceApp } from "./sdk";

const READ_TOOLS = [
	"dynamoi_list_artists",
	"dynamoi_list_campaigns",
	"dynamoi_get_campaign",
	"dynamoi_list_smart_links",
	"dynamoi_get_smart_link",
] as const;
type ReadTool = (typeof READ_TOOLS)[number];
type AccessState = {
	disposed: boolean;
	connected: boolean;
	canRead: boolean;
	targetEpoch: number;
	artistId: string | undefined;
};

/** A tenant denial applies to the artist generation, not an unrelated detail request. */
export function createWorkspaceReader(
	state: () => AccessState,
	revokeOAuth: (message: string) => void,
	revokeArtist: (artistId: string, message: string) => void,
) {
	const read = Effect.fn("Workspace.read")(function* (
		name: ReadTool,
		args: Record<string, unknown>,
	): Effect.fn.Return<
		Record<string, unknown>,
		WorkspaceReadError,
		WorkspaceApp
	> {
		const before = state();
		if (
			before.disposed ||
			!before.connected ||
			!before.canRead ||
			!READ_TOOLS.includes(name)
		) {
			return yield* new WorkspaceReadError({ message: unavailable });
		}
		const target =
			typeof args.artistId === "string" ? args.artistId : before.artistId;
		const app = yield* WorkspaceApp;
		const preview = name === "dynamoi_get_smart_link";
		const response = yield* callWorkspaceServerTool(app, {
			arguments: args,
			name,
			...(preview ? { _meta: { [FAN_PREVIEW]: true } } : {}),
		}).pipe(Effect.mapError(sdkReadError));
		const result = envelope(response);
		if (Result.isSuccess(result)) {
			return preview
				? {
						...result.success,
						[FAN_PREVIEW]: object(response._meta)[FAN_PREVIEW],
					}
				: result.success;
		}
		const error = result.failure;
		const now = state();
		if (now.disposed) {
			return yield* error;
		}
		// OAuth revocation is account-wide; selecting another record does not restore access.
		if (error.denial === "account") {
			revokeOAuth(error.message);
			return yield* error;
		}
		if (
			before.targetEpoch !== now.targetEpoch ||
			error.denial !== "tenant" ||
			!target
		) {
			return yield* error;
		}
		if (name === "dynamoi_get_campaign" || name === "dynamoi_get_smart_link") {
			// Record IDs identify their own owner, not necessarily the selected artist.
			const verified = yield* Effect.result(
				read("dynamoi_list_artists", {
					artistId: target,
					format: "json",
				}),
			);
			return yield* new WorkspaceReadError({
				message:
					state().targetEpoch === before.targetEpoch &&
					Result.isSuccess(verified) &&
					verified.success.id === target
						? "This record could not be accessed. Choose an authorized record."
						: "This record could not be accessed. Artist verification did not complete; retry this read.",
			});
		}
		if (typeof args.artistId === "string") {
			revokeArtist(
				target,
				"Artist access is unavailable. Choose another artist.",
			);
		}
		return yield* error;
	});
	return read;
}
