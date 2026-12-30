import * as Context from "effect/Context";
import { addWireIssue } from "../../shared-schemas.js";
import { NonNegativeInteger } from "../../integer-wire.js";
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import {
	ARTIST_WORKSPACE_CONTRACT,
	addRecoverySafetyIssues,
	enumWire,
	maxWire,
	minWire,
	optionalWire,
	ResultErrorRecoverySchema,
	strictWire,
	superRefineWire,
	WireUuid,
} from "../../schemas.js";
import type { ResultEnvelope } from "../../types.js";
import { invokeMcpAdapter } from "../sdk.adapter.js";
import { runMcpHostEffect } from "../effect-boundary.entrypoint.js";
import {
	artists,
	cursor,
	object,
	type FanPreview,
	type WorkspaceData,
} from "./data.js";
/** Opt-in, request-local presentation for the host. Never part of model or observer output. */
export const WorkspaceFanPreview = Context.Reference<
	((value: FanPreview) => void) | undefined
>("@dynamoi/mcp/WorkspaceFanPreview", { defaultValue: () => undefined });

const WorkspaceOutputSchema = superRefineWire(
	strictWire(
		Schema.Struct({
			data: optionalWire(
				strictWire(
					Schema.Struct({
						artistCount: NonNegativeInteger,
						artists: maxWire(
							Schema.mutable(
								Schema.Array(
									strictWire(
										Schema.Struct({
											id: WireUuid,
											name: maxWire(minWire(Schema.String, 1), 160),
											organizationName: optionalWire(
												maxWire(minWire(Schema.String, 1), 160),
											),
										}),
									),
								),
							),
							50,
						),
						nextCursor: optionalWire(maxWire(minWire(Schema.String, 1), 2048)),
					}),
				),
			),
			kind: optionalWire(
				enumWire(["validation", "business", "platform", "unknown"]),
			),
			message: optionalWire(maxWire(Schema.String, 200)),
			...ResultErrorRecoverySchema.fields,
			status: enumWire(["success", "error"]),
		}),
	),
	(result, ctx) => {
		if (result.status === "error") {
			addRecoverySafetyIssues(result, ctx);
		} else {
			for (const field of Object.keys(ResultErrorRecoverySchema.fields)) {
				if ((result as Record<string, unknown>)[field] !== undefined) {
					addWireIssue(
						ctx,
						"Recovery metadata is only valid on error results.",
						field,
					);
				}
			}
		}
		if (result.status === "success" && !result.data) {
			addWireIssue(ctx, "Success requires workspace data", "data");
		}
		if (result.status === "error" && (!result.message?.trim() || result.data)) {
			addWireIssue(ctx, "Error requires a message and no account data");
		}
	},
);
export const WORKSPACE_TOOL_DEFINITION = {
	...ARTIST_WORKSPACE_CONTRACT.mcp.definition,
	outputSchema: WorkspaceOutputSchema,
} as const;
export type WorkspaceReaders = {
	getCurrentUser(input: unknown): Promise<ResultEnvelope<object>>;
	listArtists(input: unknown): Promise<ResultEnvelope<object>>;
};
export type NativeWorkspaceReaders<E> = {
	getCurrentUser(input: unknown): Effect.Effect<ResultEnvelope<object>, E>;
	listArtists(input: unknown): Effect.Effect<ResultEnvelope<object>, E>;
};

export function openWorkspace(
	adapter: WorkspaceReaders,
): Promise<ResultEnvelope<WorkspaceData>> {
	return runMcpHostEffect(
		openWorkspaceEffect({
			getCurrentUser: (input) =>
				invokeMcpAdapter(() => adapter.getCurrentUser(input)),
			listArtists: (input) =>
				invokeMcpAdapter(() => adapter.listArtists(input)),
		}),
	);
}

const INCOMPLETE_OVERVIEW =
	"Your workspace overview returned incomplete data. Retry this read.";

export class WorkspaceReadFailure extends Schema.TaggedError<
	WorkspaceReadFailure,
	{ readonly brand: unique symbol }
>()("WorkspaceReadFailure", { message: Schema.String }) {}

function isWorkspaceArtistCount(artistCount: unknown): artistCount is number {
	return (
		typeof artistCount === "number" &&
		Number.isFinite(artistCount) &&
		Number.isInteger(artistCount) &&
		artistCount >= 0
	);
}

export const composeWorkspaceData = Effect.fn("Mcp.composeWorkspaceData")(
	function* (artistCount: number, roster: unknown) {
		if (!isWorkspaceArtistCount(artistCount))
			return yield* new WorkspaceReadFailure({ message: INCOMPLETE_OVERVIEW });
		const raw = object(roster);
		const validArtists = artists(raw["artists"]);
		if (
			!Array.isArray(raw["artists"]) ||
			raw["artists"].length > 50 ||
			validArtists.length !== raw["artists"].length
		) {
			return yield* new WorkspaceReadFailure({
				message:
					"Your artist roster returned incomplete data. Retry before treating this account as empty.",
			});
		}
		const nextCursor = cursor(raw["nextCursor"]);
		const data: WorkspaceData = {
			artistCount,
			artists: validArtists,
			...(nextCursor ? { nextCursor } : {}),
		};
		return data;
	},
);

export const openWorkspaceEffect = Effect.fn("Mcp.openWorkspace")(function* <E>(
	adapter: NativeWorkspaceReaders<E>,
): Effect.fn.Return<ResultEnvelope<WorkspaceData>, E> {
	const overview = yield* adapter.getCurrentUser({ format: "json" });
	if (overview.status === "error") {
		return overview;
	}
	if (overview.status !== "success") {
		return {
			message: INCOMPLETE_OVERVIEW,
			status: "error",
		};
	}
	const artistCount = object(overview.data)["artistCount"];
	if (!isWorkspaceArtistCount(artistCount))
		return { message: INCOMPLETE_OVERVIEW, status: "error" };
	const roster = yield* adapter.listArtists({ format: "json", limit: 50 });
	if (roster.status === "error") {
		return roster;
	}
	if (roster.status !== "success") {
		return {
			message: "Your artist roster returned incomplete data. Retry this read.",
			status: "error",
		};
	}
	return yield* composeWorkspaceData(artistCount, roster.data).pipe(
		Effect.map((data) => ({ data, status: "success" as const })),
		Effect.catch((failure) =>
			Effect.succeed({ message: failure.message, status: "error" as const }),
		),
	);
});
