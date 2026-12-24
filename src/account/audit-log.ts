// @generated from shared public contracts. Do not edit.
import { strictStruct, mutableArray } from "../wire-collections.js";
import {
	enumWire,
	recordWire,
	WireUuid,
	defaultWire,
	maxWire,
	minWire,
	optionalWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

const input = strictStruct({
	artistId: formatWire(Schema.String, WireUuid),
	cursor: optionalWire(maxWire(minWire(Schema.String, 1), 128)),
	scope: defaultWire(enumWire(["artist", "organization", "account"]), "artist"),
});

type AuditValue = AuditMessage | AuditMessage[] | number | string;

export type AuditMessage = {
	key: string;
	values?: Record<string, AuditValue> | undefined;
};

const message: Schema.Codec<AuditMessage> = Schema.suspend(() =>
	Schema.Struct({
		key: Schema.String,
		values: optionalWire(
			recordWire(
				Schema.String,
				Schema.Union([
					message,
					mutableArray(message),
					Schema.Finite,
					Schema.String,
				]),
			),
		),
	}),
);

/** @public Published by the standalone SDK. */
export const mcp = {
	accountResponseSchema: Schema.Struct({
		status: Schema.Literal("success"),
		data: mutableArray(
			Schema.Struct({
				action: message,
				actorEmail: Schema.String,
				description: message,
				id: Schema.String,
				itemContext: message,
				itemName: Schema.Union([Schema.String, message]),
				timestampIso: Schema.String,
			}),
		),
	}),
	definition: {
		description:
			"Read the same sanitized, paginated artist, organization or own-account activity with scope=artist, organization or account (artist access required). Organization scope requires organization settings authority, beyond artist access. Pass nextCursor unchanged within the same scope; cursors are bounded and scope-checked.",
		destructiveHint: false,
		name: "dynamoi_get_audit_log",
		openWorldHint: false,
		profiles: { directory: "advertised", full: "advertised" },
		readOnlyHint: true,
		schema: input,
		title: "Review account activity",
	},
	directoryReason:
		"Sanitized read-only activity under existing artist and organization authority.",
	scopes: ["dynamoi:read"],
} as const;

export const AUDIT_SETTINGS_CONTRACT = {
	capabilityId: "audit_log",
	kind: "query",
	version: 1,
	mcp,
} as const;
