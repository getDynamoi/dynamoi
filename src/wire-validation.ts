// @generated from shared public contracts. Do not edit.
import * as Data from "effect/Data";

export type WireIssue = {
	readonly message: string;
	readonly code?: string | undefined;
	readonly path?:
		readonly (PropertyKey | { readonly key: PropertyKey })[] | undefined;
};

export class WireValidationError extends Data.TaggedError(
	"WireValidationError",
)<{
	readonly message: string;
	readonly issues: readonly {
		readonly message: string;
		readonly path: readonly (string | number)[];
	}[];
}> {
	constructor(issues: readonly WireIssue[]) {
		super({
			message: issues
				.map((issue) => issue.message)
				.join("; ")
				.slice(0, 500),
			issues: issues.map((issue) => ({
				message: issue.message,
				path: (issue.path ?? []).map((part) => {
					const key = typeof part === "object" ? part.key : part;
					return typeof key === "symbol" ? String(key) : key;
				}),
			})),
		});
	}
}

/** @public Published by the standalone SDK. */
export const WIRE_UUID_PATTERN =
	/^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/u;
export function wireIsoDateTimePattern(
	options: {
		precision?: number | null;
		offset?: boolean;
		local?: boolean;
	} = {},
) {
	const dateSource = String.raw`(?:(?:\d\d[2468][048]|\d\d[13579][26]|\d\d0[48]|[02468][048]00|[13579][26]00)-02-29|\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\d|30)|(?:02)-(?:0[1-9]|1\d|2[0-8])))`;
	const hhmm = String.raw`(?:[01]\d|2[0-3]):[0-5]\d`;
	const time = (seconds: boolean) =>
		typeof options.precision === "number"
			? options.precision === -1
				? hhmm
				: options.precision === 0
					? hhmm + ":[0-5]\\d"
					: hhmm + ":[0-5]\\d\\.\\d{" + options.precision + "}"
			: seconds
				? hhmm + ":[0-5]\\d(?:\\.\\d+)?"
				: hhmm + "(?::[0-5]\\d(?:\\.\\d+)?)?";
	const zones = options.offset ? "Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)" : "Z";
	const qualified = time(true) + "(?:" + zones + ")";
	const pattern = new RegExp(
		"^" +
			dateSource +
			"T(?:" +
			qualified +
			(options.local ? "|" + time(false) : "") +
			")$",
		"u",
	);
	return pattern;
}
