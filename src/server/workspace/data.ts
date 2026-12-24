import * as Option from "effect/Option";
/** Allowlisted presentation data. Never forward arbitrary domain records to the model. */
export type WorkspaceArtist = {
	id: string;
	name: string;
	organizationName?: string;
};
export type WorkspaceData = {
	artistCount: number;
	artists: WorkspaceArtist[];
	nextCursor?: string;
};
export const FAN_PREVIEW = "dynamoi.com/fan-preview";
export type FanPreview = {
	artistId: string;
	id: string;
	theme: string;
	variables: string;
	stylesheet: string;
	panel: string;
};
export type Activity = {
	label: string;
	days: (number | undefined)[];
};
export type WorkspaceRecord = {
	artwork?: string;
	activity?: Activity[];
	reportedOnly?: boolean;
	preview?: FanPreview;
	id: string;
	artistId?: string;
	kind: "artist" | "campaign" | "smartlink";
	name: string;
	status?: string;
	campaignType?: "SMART_CAMPAIGN" | "YOUTUBE";
	isPublic?: boolean;
	sampleResults?: boolean;
	warnings?: string[];
	url?: string;
	metrics?: { label: string; value: number }[];
	period?: string;
	source?: string;
};
export const UUID =
	/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function object(value: unknown): Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: {};
}
export function text(value: unknown, max = 160): string {
	return typeof value === "string"
		? Array.from(value)
				.map((character) => {
					const code = character.codePointAt(0) ?? 0;
					return code < 32 || code === 127 ? " " : character;
				})
				.join("")
				.slice(0, max)
		: "";
}
function count(value: unknown): number | undefined {
	return typeof value === "number" && Number.isFinite(value) && value >= 0
		? value
		: undefined;
}
export function weeks(days: Activity["days"]) {
	const sum = (points: Activity["days"]) =>
		points.reduce<number>((sum, n) => sum + (n ?? 0), 0);
	return {
		firstSevenDays: sum(days.slice(0, 7)),
		lastSevenDays: sum(days.slice(7)),
	};
}
function day(value: unknown): string | undefined {
	return typeof value === "string" &&
		/^\d{4}-\d{2}-\d{2}$/.test(value) &&
		Number.isFinite(Date.parse(value)) &&
		isoDay(Date.parse(value)) === value
		? value
		: undefined;
}
const DAY = 86400000;
function isoDay(time: number) {
	return new Date(time).toISOString().slice(0, 10);
}
export function closedFortnight(now: number) {
	return { start: isoDay(now - 14 * DAY), end: isoDay(now - DAY) };
}

function windowPeriod(value: unknown): string | undefined {
	const dates = object(value);
	const start = day(dates["start"]);
	const end = day(dates["end"]);
	return start && end && start <= end ? `${start} to ${end}` : undefined;
}
export function artists(value: unknown): WorkspaceArtist[] {
	return (Array.isArray(value) ? value : []).slice(0, 50).flatMap((item) => {
		const row = object(item);
		return typeof row["id"] === "string" &&
			UUID.test(row["id"]) &&
			text(row["name"])
			? [
					{
						id: row["id"],
						name: text(row["name"]),
						...(text(row["organizationName"])
							? { organizationName: text(row["organizationName"]) }
							: {}),
					},
				]
			: [];
	});
}
export function cursor(value: unknown): string | undefined {
	return typeof value === "string" && value.length > 0 && value.length <= 2048
		? value
		: undefined;
}
const parseUrl = Option.liftThrowable((value: string) => new URL(value));

/** Only generated Dynamoi public links; no credentials, fragments or tracking query. */
export function publicLink(value: unknown): string | undefined {
	if (typeof value !== "string" || value.length > 2048) {
		return undefined;
	}
	const url = Option.getOrUndefined(parseUrl(value));
	if (
		!url ||
		url.protocol !== "https:" ||
		url.username ||
		url.password ||
		url.port ||
		!["streamit.fm", "play.dynamoi.com"].includes(url.hostname) ||
		url.search ||
		url.hash
	) {
		return undefined;
	}
	return url.href;
}
export type WorkspaceRoute = {
	artistId: string;
	kind?: "campaign" | "smartlink";
	id?: string;
};
/** Host has already decoded the app-relative path. Reject alternate/encoded forms. */
export function parseDeepLink(
	hostState: unknown,
): WorkspaceRoute | null | undefined {
	const state = object(hostState);
	if (Object.keys(state).length !== 1 || !Object.hasOwn(state, "url")) {
		return undefined;
	}
	const value = state["url"];
	if (value === "/") {
		return null;
	}
	if (
		typeof value !== "string" ||
		value.length > 180 ||
		/[%?#\\\s]/.test(value)
	) {
		return undefined;
	}
	const match = /^\/artists\/([^/]+)(?:\/(campaigns|links)\/([^/]+))?$/.exec(
		value,
	);
	if (
		!(match && UUID.test(match[1] ?? "")) ||
		(match[3] && !UUID.test(match[3]))
	) {
		return undefined;
	}
	return {
		artistId: match[1] ?? "",
		...(match[3]
			? {
					id: match[3],
					kind:
						match[2] === "campaigns"
							? ("campaign" as const)
							: ("smartlink" as const),
				}
			: {}),
	};
}
function fanPreview(
	row: Record<string, unknown>,
	artistId?: string,
): FanPreview | undefined {
	const {
		artistId: owner,
		id,
		theme,
		panel,
		variables,
		stylesheet,
	} = object(row[FAN_PREVIEW]);
	if (
		!artistId ||
		artistId !== owner ||
		owner !== row["artistId"] ||
		typeof id !== "string" ||
		id !== row["id"] ||
		typeof theme !== "string" ||
		theme !== row["theme"] ||
		!/^[a-z]+$/.test(theme) ||
		typeof panel !== "string" ||
		!panel ||
		panel.length > 100_000 ||
		typeof variables !== "string" ||
		variables.length > 1024 ||
		typeof stylesheet !== "string" ||
		!stylesheet.startsWith(`/assets/smart-link-${theme}.css?v=`) ||
		!/^\/assets\/smart-link-[a-z]+\.css\?v=\d+$/.test(stylesheet)
	)
		return;
	return { artistId, id, theme, panel, variables, stylesheet };
}

export function allowedCover(value: unknown): value is string {
	return (
		typeof value === "string" &&
		/^https:\/\/media\.(?:streamit\.fm|dynamoi\.com)\/artwork\/[\w./-]+$/.test(
			value,
		) &&
		!value.includes("..")
	);
}

// Keep daily observations out of model context. Never fill gaps or turn
// unverified coverage into a total, observed zero or growth claim.
function dailyActivity(
	analytics: Record<string, unknown>,
	period: string,
	fields: [string, string][],
	reportedOnly: boolean,
) {
	const daily = analytics["daily"];
	const start = Date.parse(period.slice(0, 10));
	if (
		!Array.isArray(daily) ||
		daily.length > 14 ||
		isoDay(start + 13 * DAY) !== period.slice(-10)
	)
		return [];
	const rows = new Map<string, Record<string, unknown>>();
	for (const point of daily) {
		const row = object(point);
		const date = day(row["date"]);
		if (
			!date ||
			rows.has(date) ||
			date < period.slice(0, 10) ||
			date > period.slice(-10)
		)
			return [];
		rows.set(date, row);
	}
	return fields.flatMap(([key, label]) => {
		const days = Array.from({ length: 14 }, (_, i) => {
			const row = rows.get(isoDay(start + i * DAY));
			if (!row) return undefined;
			if (
				key === "streamingServiceClicks" &&
				(reportedOnly || row["serviceClickEvidence"] !== undefined) &&
				row["serviceClickEvidence"] !== "available"
			)
				return undefined;
			const n = count(row[key]);
			return reportedOnly && !n ? undefined : n;
		});
		if (!days.some((n) => n !== undefined)) return [];
		if (!reportedOnly) {
			const total = count(object(analytics["totals"])[key]);
			if (
				total === undefined ||
				days.some((n) => n === undefined) ||
				days.reduce<number>((sum, n) => sum + (n ?? 0), 0) !== total
			)
				return [];
		}
		return [{ label, days }];
	});
}

export function projectRecord(
	kind: WorkspaceRecord["kind"],
	rawRecord: unknown,
	authorizedArtistId?: string,
	mode: "summary" | "detail" = "summary",
): WorkspaceRecord | undefined {
	const row = object(rawRecord);
	if (typeof row["id"] !== "string" || !UUID.test(row["id"])) {
		return undefined;
	}
	const metrics: NonNullable<WorkspaceRecord["metrics"]> = [];
	const rawAnalytics = object(row["analytics"]);
	const analyticsId =
		rawAnalytics[kind === "smartlink" ? "playLinkId" : "campaignId"];
	const analytics: Record<string, unknown> =
		(analyticsId !== undefined && analyticsId !== row["id"]) ||
		(rawAnalytics["artistId"] !== undefined &&
			rawAnalytics["artistId"] !== authorizedArtistId)
			? {}
			: rawAnalytics;
	const totals = object(analytics["totals"]);
	const fields: [string, string][] =
		kind === "smartlink"
			? [
					["streamingServiceClicks", "Streaming service clicks"],
					["anonymousVisits", "Anonymous visits"],
					["youtubeVideoPlays", "YouTube video plays"],
				]
			: [
					["clicks", "Ad clicks"],
					["impressions", "Ad impressions"],
				];
	const warnings: string[] = [];
	const availability = analytics["countsAvailability"];
	const verified = availability === "available" || availability === "sample";
	const sampleResults = availability === "sample";
	const period = windowPeriod(analytics["dateRange"]);
	const reportedOnly =
		kind === "smartlink" &&
		availability === "incomplete" &&
		analytics["artistId"] === authorizedArtistId &&
		analyticsId === row["id"];
	const activity =
		mode === "detail" && period && (verified || reportedOnly)
			? dailyActivity(analytics, period, fields, reportedOnly)
			: [];
	if (reportedOnly && activity.length) {
		warnings.push(
			"Partial results. Only reported activity is shown. Gaps are unknown, and totals are unavailable.",
		);
	} else if (mode === "detail" && Object.keys(analytics).length === 0) {
		warnings.push("Results are unavailable right now. Try again later.");
	} else if (
		!verified &&
		(mode === "detail" || Object.keys(analytics).length > 0)
	) {
		warnings.push(
			availability === "not_linked"
				? "No ad platform is linked to this campaign yet."
				: "There isn’t enough data to show reliable totals yet.",
		);
	}
	for (const [key, label] of verified ? fields : []) {
		const value = count(totals[key]);
		if (value !== undefined) {
			metrics.push({ label, value });
		}
	}
	const url =
		kind === "smartlink" && row["isPublic"] === true
			? publicLink(row["publicUrl"])
			: undefined;
	const preview =
		url && mode === "detail" ? fanPreview(row, authorizedArtistId) : undefined;
	const link = object(row["smartLink"]);
	const cover = link["coverImageUrl"];
	return {
		...(kind === "smartlink" &&
		mode === "detail" &&
		link["id"] === row["id"] &&
		link["artistId"] === authorizedArtistId &&
		authorizedArtistId &&
		allowedCover(cover)
			? { artwork: cover }
			: {}),
		...(activity.length ? { activity, reportedOnly } : {}),
		...(preview ? { preview } : {}),
		id: row["id"],
		...(authorizedArtistId && UUID.test(authorizedArtistId)
			? { artistId: authorizedArtistId }
			: typeof row["artistId"] === "string" && UUID.test(row["artistId"])
				? { artistId: row["artistId"] }
				: kind === "artist"
					? { artistId: row["id"] }
					: {}),
		...(warnings.length > 0 ? { warnings } : {}),
		kind,
		...(kind === "campaign" &&
		(row["campaignType"] === "SMART_CAMPAIGN" ||
			row["campaignType"] === "YOUTUBE")
			? { campaignType: row["campaignType"] }
			: {}),
		...(kind === "smartlink" ? { isPublic: row["isPublic"] === true } : {}),
		...(sampleResults ? { sampleResults: true } : {}),
		name:
			text(
				kind === "smartlink"
					? row["releaseTitle"]
					: (row["contentTitle"] ?? row["name"]),
			) || "Untitled",
		...(text(row["status"] ?? row["publishState"], 80)
			? { status: text(row["status"] ?? row["publishState"], 80) }
			: {}),
		...(url ? { url } : {}),
		...(metrics.length > 0 ? { metrics } : {}),
		...(period ? { period } : {}),
		...(metrics.length > 0
			? {
					source:
						kind === "smartlink"
							? sampleResults
								? "Sample Smart Link results"
								: "Smart Link analytics"
							: sampleResults
								? "Sample campaign results"
								: "Ad-network delivery",
				}
			: {}),
	};
}
export function selectedContext(record: WorkspaceRecord): string {
	// Explicit selected entity references only; no account-wide identifiers or raw records.
	return JSON.stringify({
		artistId:
			record.artistId && UUID.test(record.artistId)
				? record.artistId
				: undefined,
		id: UUID.test(record.id) ? record.id : undefined,
		name: text(record.name),
		...(record.warnings?.length
			? {
					warnings: record.warnings
						.slice(0, 3)
						.map((warning) => text(warning, 160)),
				}
			: {}),
		type: record.kind,
		...(record.status ? { status: text(record.status, 80) } : {}),
		...(record.isPublic === true && publicLink(record.url)
			? { url: publicLink(record.url) }
			: {}),
		...(record.metrics?.length
			? {
					metrics: record.metrics.slice(0, 5).map(({ label, value }) => {
						const activity = record.activity?.find(
							(item) => item.label === label,
						);
						return {
							label: text(label, 80),
							value: count(value) ?? 0,
							...(activity && !record.reportedOnly ? weeks(activity.days) : {}),
						};
					}),
					source: text(record.source, 180),
				}
			: {}),
		...(record.period ? { period: text(record.period, 40) } : {}),
	});
}

/** Auto-selection requires a complete roster without duplicate names. */
export function initialArtist(
	roster: WorkspaceArtist[],
	rosterCursor?: string,
): WorkspaceArtist | undefined {
	if (rosterCursor) {
		return undefined;
	}
	const names = new Set<string>();
	for (const artist of roster) {
		if (names.has(artist.name)) {
			return undefined;
		}
		names.add(artist.name);
	}
	return roster[0];
}
export function artistLabel(
	artist: WorkspaceArtist,
	roster: WorkspaceArtist[],
): string {
	const label = (row: WorkspaceArtist) =>
		row.organizationName ? `${row.name} — ${row.organizationName}` : row.name;
	const base = label(artist);
	const duplicates = roster.filter((row) => label(row) === base);
	return duplicates.length > 1
		? `${base} (choice ${duplicates.findIndex((row) => row.id === artist.id) + 1})`
		: base;
}
