// @generated from shared public contracts. Do not edit.
import { strictStruct } from "../wire-collections.js";
import {
	enumWire,
	WireUuid,
	defaultWire,
	lengthWire,
	maxWire,
	minWire,
	optionalWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

/** @public Shared with the standalone SDK projection. */
export const ArtistIntakeInputSchema = strictStruct({
	action: enumWire(["search", "preview", "spotify"]),
	countryCode: optionalWire(lengthWire(Schema.String, 2)),
	locale: defaultWire(Schema.String, "en"),
	organizationId: optionalWire(formatWire(Schema.String, WireUuid)),
	query: optionalWire(maxWire(minWire(trimWire(Schema.String), 3), 80)),
	url: optionalWire(minWire(trimWire(Schema.String), 1)),
});

export const ARTIST_INTAKE_TOOL_DEFINITION = {
	description:
		"Search Spotify artists by query, preview a Spotify artist URL, or intake an artist from a Spotify URL. Intake creates a workspace when you have no editable workspace, and organizationId selects an existing editable workspace. Existing claims, entitlements, caps and provider quotas apply. Sign in through the app or web first.",
	destructiveHint: true,
	name: "dynamoi_onboard_artist",
	openWorldHint: true,
	profiles: { directory: "advertised", full: "advertised" },
	readOnlyHint: false,
	schema: ArtistIntakeInputSchema,
	title: "Find or add an artist from Spotify",
} as const;
