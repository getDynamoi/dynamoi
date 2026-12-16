import {
	nullableWire,
	enumWire,
	WireUuid,
	defaultWire,
	maxWire,
	minWire,
	omitWire,
	optionalWire,
	strictWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const MobileAccountDeleteResponseSchema = Schema.Struct({
	status: Schema.Literal("deletion_started"),
});

export const AccountDeletionWebMcpSchema = strictWire(
	Schema.Struct({
		clientRequestId: formatWire(Schema.String, WireUuid),
		confirmation: optionalWire(Schema.Literal("DELETE MY ACCOUNT")),
		expectedSnapshot: optionalWire(Schema.String),
		phase: defaultWire(enumWire(["preview", "confirm"]), "preview"),
	}),
);

/** @public Published npm API of `@dynamoi/mcp/account/settings`; external consumers may import it. */
export const DeleteAccountSchema = strictWire(
	Schema.Struct({
		authProvider: optionalWire(
			nullableWire(enumWire(["apple", "google", "email"])),
		),
		...AccountDeletionWebMcpSchema.fields,
		siwaAuthorizationCode: optionalWire(
			nullableWire(maxWire(minWire(trimWire(Schema.String), 1), 4096)),
		),
	}),
);

export const ACCOUNT_DELETION_CONTRACT = {
	capabilityId: "account",
	kind: "command",
	mcp: {
		dataSchema: Schema.Union([
			strictWire(
				Schema.Struct({
					clientRequestId: formatWire(Schema.String, WireUuid),
					preview: strictWire(
						Schema.Struct({
							current: strictWire(
								Schema.Struct({
									blockers: Schema.mutable(Schema.Array(Schema.String)),
									membershipCount: Schema.Finite.check(Schema.isInt()).check(
										Schema.isGreaterThanOrEqualTo(0),
									),
									ownedArtistIds: Schema.mutable(Schema.Array(Schema.String)),
									ownedSmartLinkIds: Schema.mutable(
										Schema.Array(Schema.String),
									),
								}),
							),
							proposed: omitWire(AccountDeletionWebMcpSchema, { phase: true }),
							expected: strictWire(
								Schema.Struct({
									expectedSnapshot: Schema.String,
									confirmation: Schema.Literal("DELETE MY ACCOUNT"),
								}),
							),
							consequence: Schema.String,
						}),
					),
					confirmation: strictWire(
						Schema.Struct({
							expectedSnapshot: Schema.String,
							confirmation: Schema.Literal("DELETE MY ACCOUNT"),
						}),
					),
				}),
			),
			MobileAccountDeleteResponseSchema,
		]),
		definition: {
			description:
				"Preview account deletion eligibility and blockers without changing anything. Show the irreversible consequences, then obtain DELETE MY ACCOUNT and call with phase=confirm, clientRequestId, confirmation and the preview expectedSnapshot. Deletion starts cleanup; it does not promise all records are erased.",
			destructiveHint: true,
			name: "dynamoi_delete_account",
			openWorldHint: true,
			profiles: { directory: "excluded", full: "advertised" },
			readOnlyHint: false,
			schema: DeleteAccountSchema,
			title: "Delete Account",
		},
		directoryReason:
			"Existing full-profile-only irreversible account deletion; strong human confirmation is required.",
		scopes: ["dynamoi:read", "dynamoi:mcp.full"],
	},
	version: 1,
} as const;
