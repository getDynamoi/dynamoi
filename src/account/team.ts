import {
	enumWire,
	WireEmail,
	WireUuid,
	lowercaseWire,
	maxWire,
	optionalWire,
	strictWire,
	superRefineWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const teamEmail = maxWire(
	formatWire(lowercaseWire(trimWire(Schema.String)), WireEmail),
	320,
);

const manage = superRefineWire(
	strictWire(
		Schema.Struct({
			action: enumWire([
				"update_role",
				"remove_member",
				"revoke_invitation",
				"invite_editor",
			]),
			email: optionalWire(teamEmail),
			phase: optionalWire(enumWire(["preview", "confirm"])),
			clientRequestId: optionalWire(formatWire(Schema.String, WireUuid)),
			expectedSnapshot: optionalWire(Schema.String),
			scope: optionalWire(enumWire(["artist", "organization"])),
			role: optionalWire(enumWire(["admin", "editor", "viewer"])),
			expectedRole: optionalWire(enumWire(["admin", "editor", "viewer"])),
			targetId: formatWire(Schema.String, WireUuid).annotate({
				description:
					"Artist ID for invite_editor; artist or organization membership row ID for update_role/remove_member; pending invitation row ID for revoke_invitation. Read row IDs from dynamoi_get_team.",
			}),
		}),
	),
	(input, ctx) => {
		if (input.action === "invite_editor") {
			if (!input.email || !input.clientRequestId)
				ctx.addIssue({
					code: "custom",
					message: "email and clientRequestId are required for invite_editor",
				});
			if (input.scope !== undefined && input.scope !== "artist")
				ctx.addIssue({
					code: "custom",
					message: "Invitations grant artist access only",
				});
		} else if (
			input.email !== undefined ||
			input.phase !== undefined ||
			input.clientRequestId !== undefined ||
			input.expectedSnapshot !== undefined
		) {
			ctx.addIssue({
				code: "custom",
				message: "Invitation fields are only valid for invite_editor",
			});
		}
		if (
			(input.action === "update_role") !==
			(input.expectedRole !== undefined)
		) {
			ctx.addIssue({
				code: "custom",
				message: "expectedRole is required only for update_role",
				path: ["expectedRole"],
			});
		}
		if ((input.action === "update_role") !== (input.role !== undefined)) {
			ctx.addIssue({
				code: "custom",
				message: "role is required only for update_role",
				path: ["role"],
			});
		}
	},
);

const read = strictWire(
	Schema.Struct({
		artistId: formatWire(Schema.String, WireUuid),
		scope: optionalWire(enumWire(["artist", "organization"])),
		includeHistory: optionalWire(Schema.Boolean),
	}),
);

const profiles = { directory: "advertised", full: "advertised" } as const;

export const definition = {
	name: "dynamoi_manage_team",
	title: "Manage Team",
	description:
		"Invite an editor with action=invite_editor: targetId is the artist ID; email and clientRequestId are required. Preview first, obtain user confirmation, then send phase=confirm with expectedSnapshot. Confirmation sends a transactional email, limited to 10 confirmed invitations per inviter/workspace/hour. Other actions change an organization member's role, remove a member or revoke a pending organization invitation using the same authority and transactional protections as web. targetId is the membership or pending invitation row ID from dynamoi_get_team; scope defaults to organization and may explicitly select artist. Admin and verified last-admin protections apply; removal can revoke access and pending invitations.",
	schema: manage,
	profiles,
	readOnlyHint: false,
	destructiveHint: true,
	openWorldHint: true,
} as const;

export const TEAM_READ_CONTRACT = {
	capabilityId: "org_team",
	kind: "query",
	version: 1,
	mcp: {
		definition: {
			name: "dynamoi_get_team",
			title: "Get Team",
			description:
				"Read members and pending invitations for an authorized artist or organization team. Artist collaboration alone never grants organization roster access. No invitation tokens or role mutations. Optional scope=artist reads artist collaborators only; an omitted scope reads the organization team for an organization artist and the artist team for a standalone artist. includeHistory=true includes retained deleted, accepted and expired invitations; the default returns pending invitations.",
			schema: read,
			profiles,
			readOnlyHint: true,
			destructiveHint: false,
			openWorldHint: false,
		},
		scopes: ["dynamoi:read"],
		directoryReason:
			"Existing authorized roster read; optional artist scope reads only artist collaborators.",
	},
} as const;

export const TEAM_ROLE_CONTRACT = {
	capabilityId: "org_team",
	kind: "command",
	version: 1,
	mcp: {
		definition,
		action: "update_role",
		scopes: ["dynamoi:read", "dynamoi:platform.write"],
		directoryReason:
			"Existing admin-authorized role mutation with last-admin protection.",
	},
} as const;
