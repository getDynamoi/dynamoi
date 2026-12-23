// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import {
	nullableWire,
	maxWire,
	minWire,
	optionalWire,
	refineWire,
	trimWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

/** @public Published by the standalone SDK. */
export const ACCOUNT_NAME_MAX_LENGTH = 100;

/** @public Published by the standalone SDK. */
export const AccountProfileInputSchema = refineWire(
	strictStruct({
		confirm: optionalWire(Schema.Boolean),
		expectedName: optionalWire(nullableWire(Schema.String)),
		expectedPreferredLocale: optionalWire(nullableWire(Schema.String)),
		name: optionalWire(
			maxWire(minWire(trimWire(Schema.String), 1), ACCOUNT_NAME_MAX_LENGTH),
		),
		preferredLocale: optionalWire(minWire(Schema.String, 1)),
	}),
	(input) => input.name !== undefined || input.preferredLocale !== undefined,
	"Provide name or preferredLocale.",
);

export const ACCOUNT_LANGUAGE_CONTRACT = {
	capabilityId: "account_language",
	kind: "command",
	mcp: {
		definition: {
			description:
				"Preview a display name or preferred language change. Show the preview and obtain explicit confirmation, then echo the expected current values with confirm=true.",
			destructiveHint: true,
			name: "dynamoi_update_account_profile",
			openWorldHint: false,
			profiles: { directory: "advertised", full: "advertised" },
			readOnlyHint: false,
			schema: AccountProfileInputSchema,
			title: "Update Account Profile",
		},
		directoryReason:
			"Preserves the existing reviewed account profile tool and its explicit-confirmation contract.",
		scopes: ["dynamoi:read", "dynamoi:platform.write"],
	},
	version: 1,
} as const;
