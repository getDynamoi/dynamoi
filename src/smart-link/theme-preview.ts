// Generated from packages/application-api-contract/src/public-wire/smart-link/theme-preview.ts. Do not edit.
import {
	maxWire,
	minWire,
	optionalWire,
	strictWire,
	trimWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

const sampleText = maxWire(minWire(trimWire(Schema.String), 1), 80);

export const MobileArtistThemePreviewResponseSchema = Schema.Struct({
	html: Schema.String,
	releaseTitle: Schema.String,
	sampleCount: Schema.Finite.check(Schema.isInt()).check(
		Schema.isGreaterThan(0),
	),
	sampleIndex: Schema.Finite.check(Schema.isInt()).check(
		Schema.isGreaterThanOrEqualTo(0),
	),
});

const smartLinkThemePreviewDescription =
	"Use this when the user asks what Dynamoi Smart Link pages can look like, wants to compare Smart Link themes, or asks to preview the available themes before creating or updating a free Smart Link. This is a read-only visual preview and does not create, publish, update, or promote a Smart Link.";

export const SMART_LINK_THEME_PREVIEW_CONTRACT = {
	mcp: {
		descriptions: {
			full: `${smartLinkThemePreviewDescription} When you can access more than one artist, pass artistName with the exact name of the artist to preview.`,
		},
		definition: {
			description: smartLinkThemePreviewDescription,
			destructiveHint: false,
			name: "dynamoi_preview_smart_link_themes",
			openWorldHint: false,
			profiles: { directory: "advertised", full: "advertised" },
			readOnlyHint: true,
			schema: strictWire(
				Schema.Struct({
					artistName: optionalWire(sampleText),
					releaseTitle: optionalWire(sampleText),
				}),
			),
			title: "Preview Smart Link Themes",
		},
		directoryReason:
			"Read-only existing theme preview, including fictional directory samples.",
		scopes: ["dynamoi:read"],
	},
	mobile: { responseSchema: MobileArtistThemePreviewResponseSchema },
} as const;
