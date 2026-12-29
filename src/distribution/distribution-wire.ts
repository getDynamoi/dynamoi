// @generated from shared public contracts. Do not edit.
import { strictStruct, mutableArray } from "../wire-collections.js";
import {
	enumWire,
	nullableWire,
	WireUuid,
	defaultWire,
	maxWire,
	minWire,
	optionalWire,
	formatWire,
} from "../wire-schema.js";
import * as Schema from "effect/Schema";

export const DistributionEligibilityReasonSchema = enumWire([
	"already_active",
	"application_submitted",
	"spotify_connection_required",
	"metrics_unavailable",
	"missing_identity",
	"below_threshold",
	"eligible",
]);
const DynamoiGetDistributionStatusInputSchema = strictStruct({
	artistId: formatWire(Schema.String, WireUuid),
	section: enumWire([
		"application",
		"agreement",
		"catalog",
		"releases",
		"foundation",
	]),
});

export const readDefinition = {
	description:
		"Check an artist’s catalog, agreement, application or recent release submissions. Release intake status requires editor access, as on web; catalog retains viewer scoping. Catalog is a status overview; releases returns the latest 20 submissions, not complete history. Rights and agreement attestation and sending releases to stores are done by the artist in web or the app.",
	destructiveHint: false,
	name: "dynamoi_get_distribution_status",
	openWorldHint: false,
	readOnlyHint: true,
	profiles: { directory: "advertised", full: "advertised" },
	schema: DynamoiGetDistributionStatusInputSchema,
	title: "Check a release or agreement",
} as const;

export const DynamoiPrepareDistributionReleaseInputSchema = strictStruct({
	artistId: formatWire(Schema.String, WireUuid),
	desiredReleaseDate: Schema.String,
	hasCollaborators: Schema.Boolean,
	labelName: nullableWire(Schema.String),
	notes: nullableWire(Schema.String),
	releaseTitle: Schema.String,
	releaseType: Schema.String,
	splits: mutableArray(
		strictStruct({
			payeeEmail: Schema.String,
			payeeName: Schema.String,
			payeeRole: nullableWire(Schema.String),
			sharePercent: Schema.Finite,
		}),
	),
	tracks: mutableArray(
		strictStruct({
			isrc: nullableWire(Schema.String),
			title: Schema.String,
			trackNumber: Schema.Finite,
			versionTitle: nullableWire(Schema.String),
		}),
	),
});

export const prepareDefinition = {
	description:
		"Prepare metadata, tracks and proposed splits for artist review in a private expiring web form. Does not submit a release, attest rights, accept agreements or invite collaborators.",
	destructiveHint: true,
	name: "dynamoi_prepare_distribution_release",
	openWorldHint: false,
	readOnlyHint: false,
	profiles: { directory: "advertised", full: "advertised" },
	schema: DynamoiPrepareDistributionReleaseInputSchema,
	title: "Prepare a release for review",
} as const;

const RoyaltyMonthSchema = Schema.String.check(
	Schema.isPattern(/^\d{4}-(0[1-9]|1[0-2])$/, {
		toJsonSchema: () => ({ pattern: /^\d{4}-(0[1-9]|1[0-2])$/.source }),
	}),
);

export const DynamoiGetEarningsInputSchema = strictStruct({
	action: defaultWire(
		enumWire(["overview", "ranking", "geography", "statement"]),
		"overview",
	).annotate({
		description:
			"Choose overview for monthly trends, ranking for filtered comparisons, geography for an unfiltered country map, or statement for one statement month.",
	}),
	artistIds: optionalWire(
		maxWire(minWire(mutableArray(formatWire(Schema.String, WireUuid)), 1), 50),
	).annotate({
		description:
			"Narrow the signed-in payee’s report to selected artists. Artist access alone never grants royalties access.",
	}),
	axis: defaultWire(enumWire(["statement", "earned"]), "statement").annotate({
		description:
			"Group by statement month or month earned. Payee share always follows the statement month.",
	}),
	countryCode: optionalWire(maxWire(Schema.String, 10)).annotate({
		description: "Use a country from the report for overview or ranking only.",
	}),
	cursor: optionalWire(
		strictStruct({
			countryCode: maxWire(Schema.String, 10),
			month: RoyaltyMonthSchema,
			storeKey: maxWire(minWire(Schema.String, 1), 500),
			trackKey: maxWire(minWire(Schema.String, 1), 500),
		}),
	).annotate({
		description:
			"Pass the previous overview’s nextCursor unchanged with the original dates, artist scope and filters.",
	}),
	dimension: defaultWire(
		enumWire(["track", "artist", "store", "country"]),
		"track",
	).annotate({
		description:
			"Group a ranking by recording, artist, store or country. Store and country detail require sufficient access.",
	}),
	fromMonth: RoyaltyMonthSchema.annotate({
		description:
			"First included month as YYYY-MM. Use the same month as toMonth for a statement.",
	}),
	limit: defaultWire(
		maxWire(minWire(Schema.Finite.check(Schema.isInt()), 1), 300),
		300,
	),
	storeFamily: optionalWire(maxWire(minWire(Schema.String, 1), 500)).annotate({
		description:
			"Filter overview or ranking by a store family from the report.",
	}),
	storeKey: optionalWire(maxWire(minWire(Schema.String, 1), 500)).annotate({
		description: "Exact store key for overview detail only.",
	}),
	toMonth: RoyaltyMonthSchema.annotate({
		description:
			"Last included month as YYYY-MM. Keep the range within 60 months and allow for any required prior window.",
	}),
	trackKey: optionalWire(maxWire(minWire(Schema.String, 1), 500)).annotate({
		description:
			"Use the recording key returned for this payee. For one song by country choose ranking with dimension country.",
	}),
	withPrior: defaultWire(Schema.Boolean, true).annotate({
		description:
			"Include the preceding equal-length period for geography when available.",
	}),
});

export const earningsDefinition = {
	description:
		"Use this for the signed-in payee’s own distribution royalties by song, store, country or month. Restrict to their artistIds when requested. Team or artist access never grants payee access. action=overview returns the payee's own share in USD, range totals, monthly totals and at most 50 detail rows, narrowed by trackKey, storeKey, storeFamily and countryCode (total and months cover the whole range, filteredTotal covers the matching rows). action=ranking returns up to 300 rows by dimension (track, artist, store, country), with their filtered totalUsd, narrowed by trackKey, storeFamily and countryCode. Use action=ranking with dimension=country and trackKey to compare countries for one recording. action=geography returns the country map with optional prior-window comparison and accepts no exploration filters. Country and store details may be unavailable for track-only access. action=statement returns the aggregate monthly statement for one statement month: use axis=statement and equal fromMonth/toMonth, with no exploration filters or cursor. No new files are created. The detailed CSV is a bulk file download; the human downloads it on web at https://dynamoi.com/dashboard/user/royalties. Rankings and prior-window geography read an equal preceding window within the owner's 60-month bound. For overview pagination, pass nextCursor unchanged to continue with the same range, axis, artists and filters. fromMonth/toMonth are inclusive YYYY-MM, at most 60 months. axis=statement groups by statement month; earned groups by royalty month, while payee share always follows statement month. Nullable amounts or counts mean unavailable; an explicit 0 is measured zero. Empty rows mean no matching data; an error means unavailable, never zero earnings. This grants no payout or tax authority and performs no writes.",
	destructiveHint: false,
	name: "dynamoi_get_earnings",
	openWorldHint: false,
	readOnlyHint: true,
	profiles: { directory: "advertised", full: "advertised" },
	schema: DynamoiGetEarningsInputSchema,
	title: "Read my distribution earnings",
} as const;
