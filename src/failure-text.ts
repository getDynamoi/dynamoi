import * as Formatter from "effect/Formatter";

/** A thrown value's reason, never empty: each tag down the cause chain up to the first message. */
export function failureText(failure: unknown, depth = 0): string {
	if (!(failure instanceof Error))
		return typeof failure === "string" && failure
			? failure
			: Formatter.format(failure);
	const tag =
		"_tag" in failure && typeof failure._tag === "string"
			? failure._tag
			: failure.name;
	if (failure.message) return `${tag}: ${failure.message}`;
	return failure.cause === undefined || depth >= 4
		? tag
		: `${tag} <- ${failureText(failure.cause, depth + 1)}`;
}
