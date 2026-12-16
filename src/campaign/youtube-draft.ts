import {
	enumWire,
	nullableWire,
	WireIsoDateTime,
	WireUuid,
	lengthWire,
	maxWire,
	minWire,
	optionalWire,
	refineWire,
	strictWire,
	superRefineWire,
	trimWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

const UserIntentSummarySchema = optionalWire(
	maxWire(trimWire(Schema.String), 500),
);

const IsoCalendarDateSchema = refineWire(
	Schema.String.check(
		Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/, {
			toJsonSchema: () => ({ pattern: /^\d{4}-\d{2}-\d{2}$/.source }),
		}),
	),
	(value) => {
		const date = new Date(value + "T00:00:00.000Z");
		return (
			Number.isFinite(date.getTime()) &&
			date.toISOString().slice(0, 10) === value
		);
	},
	{ message: "must be a valid calendar date" },
);

const YouTubeStrategySchema = enumWire([
	"CHEAPEST_VIEWS",
	"ORGANIC_VIEWS",
	"SUBSCRIBERS",
	"ORGANIC_VIEWS_AND_SUBSCRIBERS",
	"ADSENSE_ROI",
]).annotate({
	description: `YouTube campaign strategy. Labels for users: CHEAPEST_VIEWS = Views, ORGANIC_VIEWS = Watch Time, SUBSCRIBERS = Subscribers, ORGANIC_VIEWS_AND_SUBSCRIBERS = Channel Growth (default for non-monetized channels), ADSENSE_ROI = Revenue (monetized channels only).`,
});

/** @public Published npm API of `@dynamoi/mcp/campaign/youtube-draft`; external consumers may import it. */
export const DynamoiManageYoutubeDraftInputSchema = superRefineWire(
	strictWire(
		Schema.Struct({
			action: enumWire([
				"inspect",
				"discard",
				"setup",
				"videos",
				"screen",
				"save_content",
				"save_location",
				"save_ad_copy",
				"save_budget",
			]),
			adCopySave: optionalWire(
				strictWire(
					Schema.Struct({
						adCopy: Schema.String,
						campaignId: WireUuid,
						mode: enumWire(["assisted", "preserve"]),
					}),
				),
			),
			artistId: formatWire(Schema.String, WireUuid),
			budgetSave: optionalWire(
				strictWire(
					Schema.Struct({
						budgetAmountCents: Schema.Finite.check(Schema.isInt()).check(
							Schema.isGreaterThan(0),
						),
						budgetAmountMinor: optionalWire(
							Schema.Finite.check(Schema.isInt()).check(
								Schema.isGreaterThan(0),
							),
						),
						budgetType: enumWire(["DAILY", "TOTAL"]),
						campaignId: WireUuid,
						currency: optionalWire(lengthWire(Schema.String, 3)),
						endDate: nullableWire(
							Schema.Union([
								IsoCalendarDateSchema,
								formatWire(Schema.String, WireIsoDateTime()),
							]),
						),
					}),
				),
			),
			campaignId: optionalWire(formatWire(Schema.String, WireUuid)),
			contentSave: optionalWire(
				strictWire(
					Schema.Struct({
						campaignId: WireUuid,
						playlistId: optionalWire(
							nullableWire(maxWire(minWire(trimWire(Schema.String), 1), 128)),
						),
						strategy: YouTubeStrategySchema,
						videoId: maxWire(minWire(trimWire(Schema.String), 1), 100),
					}),
				),
			),
			expectedUpdatedAt: optionalWire(
				formatWire(Schema.String, WireIsoDateTime()),
			),
			locationSave: optionalWire(
				strictWire(
					Schema.Struct({
						campaignId: WireUuid,
						targeting: Schema.Union([
							strictWire(Schema.Struct({ mode: Schema.Literal("GLOBAL") })),
							strictWire(
								Schema.Struct({
									countries: maxWire(
										minWire(
											Schema.mutable(
												Schema.Array(lengthWire(trimWire(Schema.String), 2)),
											),
											1,
										),
										250,
									),
									mode: Schema.Literal("COUNTRIES"),
								}),
							),
						]),
					}),
				),
			),
			pageToken: optionalWire(
				nullableWire(maxWire(minWire(trimWire(Schema.String), 1), 512)),
			),
			userIntentSummary: optionalWire(UserIntentSummarySchema),
			videoId: optionalWire(maxWire(minWire(trimWire(Schema.String), 1), 100)),
		}),
	),
	(data, ctx) => {
		for (const [action, field] of [
			["screen", "videoId"],
			["save_content", "contentSave"],
			["save_location", "locationSave"],
			["save_ad_copy", "adCopySave"],
			["save_budget", "budgetSave"],
		] as const) {
			if (data.action === action && !data[field]) {
				ctx.addIssue({
					code: "custom",
					message: `${field} is required for ${action}`,
					path: [field],
				});
			}
		}
		if (data.action === "discard" && !data.campaignId) {
			ctx.addIssue({
				code: "custom",
				message: "campaignId is required to discard a draft",
				path: ["campaignId"],
			});
		}
		if (data.action === "discard" && !data.expectedUpdatedAt) {
			ctx.addIssue({
				code: "custom",
				message: "expectedUpdatedAt is required to discard a draft",
				path: ["expectedUpdatedAt"],
			});
		}
		if (data.action === "discard" && !data.userIntentSummary) {
			ctx.addIssue({
				code: "custom",
				message: "userIntentSummary is required to discard a draft",
				path: ["userIntentSummary"],
			});
		}
	},
);

export const YOUTUBE_DRAFT_TOOL_DEFINITION = {
	description:
		"Editor access required. Returns the current draft summary in data and the native operation response in stepResult. Read native setup with setup, browse videos with videos and optional pageToken, screen with screen and videoId. Save draft steps with save_content/contentSave={campaignId,videoId,playlistId,strategy}, save_location/locationSave={campaignId,targeting:{mode:GLOBAL}|{mode:COUNTRIES,countries:[US]}}, save_ad_copy/adCopySave={campaignId,adCopy,mode:assisted|preserve}, or save_budget/budgetSave={campaignId,budgetAmountCents,budgetType,endDate,currency?,budgetAmountMinor?}. Amounts are exact minor units in the artist currency; use the setup budget policy. Reuse the campaignId when retrying. Draft saves never launch, change live campaigns or call Google Ads; launch is a separate step. Inspect a recoverable draft with inspect. If a save returns that the campaign draft changed, call inspect. When it returns a draft, continue it with its campaignId and updatedAt as expectedUpdatedAt; if its campaignId is not the one you used, ask the user first. When no draft is returned, start again with save_content and a new campaignId without expectedUpdatedAt. Use discard only on explicit user request with campaignId, expectedUpdatedAt from inspect and userIntentSummary. Discard cannot be undone.",
	destructiveHint: true,
	name: "dynamoi_manage_youtube_draft",
	openWorldHint: true,
	readOnlyHint: false,
	schema: DynamoiManageYoutubeDraftInputSchema,
	title: "Manage YouTube Draft",
	profiles: { full: "advertised", directory: "advertised" },
} as const;

export const YOUTUBE_DRAFT_SETUP_CONTRACT = {
	capabilityId: "youtube_draft_setup",
	kind: "query",
	version: 1,
	mcp: {
		action: "setup",
		definition: YOUTUBE_DRAFT_TOOL_DEFINITION,
		directoryReason:
			"Existing YouTube draft tool and exact action; catalog unchanged.",
		scopes: ["dynamoi:read", "dynamoi:campaign.write"],
	},
} as const;
