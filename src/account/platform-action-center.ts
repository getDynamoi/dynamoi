// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import { WireUuid, formatWire } from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const PLATFORM_ACTION_CENTER_CONTRACT = {
	capabilityId: "platform_action_center",
	kind: "query",
	version: 1,
	mcp: {
		definition: {
			name: "dynamoi_get_action_center",
			title: "Get Action Center",
			description:
				"Read an artist's platform Action Center after authenticated artist access. YouTube tasks are available only in the dashboard. Preserve revision, task states, steps and primary/secondary actions: open_url opens a URL; navigate is dashboard navigation. Reading does not complete or approve a task. Unavailable data is an error, not an empty task list.",
			schema: strictStruct({ artistId: formatWire(Schema.String, WireUuid) }),
			profiles: { full: "advertised", directory: "advertised" },
			readOnlyHint: true,
			destructiveHint: false,
			openWorldHint: false,
		},
		scopes: ["dynamoi:read", "dynamoi:platform.read"],
		directoryReason:
			"Existing authenticated artist Action Center read; no provider approval or mutation.",
	},
} as const;
