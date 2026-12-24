import { weeks, type WorkspaceRecord } from "./data";

const dateFormat = (options: Intl.DateTimeFormatOptions) =>
	new Intl.DateTimeFormat("en", { ...options, timeZone: "UTC" });
const full = dateFormat({ month: "short", day: "numeric", year: "numeric" });
const short = dateFormat({ month: "short", day: "numeric" });
const weekday = dateFormat({ weekday: "short" });
const labels = new Map([
	["Streaming service clicks", "Service clicks"],
	["Anonymous visits", "Page visits"],
	["YouTube video plays", "Video plays"],
]);
const number = (n: number) => n.toLocaleString();
export function renderResults(panel: HTMLElement, detail: WorkspaceRecord) {
	const doc = panel.ownerDocument;
	function part<K extends keyof HTMLElementTagNameMap>(
		parent: HTMLElement,
		tag: K,
		name: string,
		value?: string,
	) {
		const el = doc.createElement(tag);
		el.className = name;
		if (value !== undefined) el.textContent = value;
		parent.append(el);
		return el;
	}
	const range = detail.period;
	const start = range ? Date.parse(range.slice(0, 10)) : 0;
	const date = (i: number) => start + i * 86400000;
	const partial = detail.reportedOnly;
	const series = detail.activity ?? [];
	const totals = detail.metrics ?? [];
	const fields = partial ? series : totals;
	const charted = series.length > 0;
	const period = range
		? full.formatRange(start, Date.parse(range.slice(-10)))
		: "";
	const results = part(panel, "section", "results");
	results.setAttribute("aria-label", "Results");
	const periodText = part(results, "p", "period");
	const caption = (window: string) =>
		[detail.sampleResults ? "Sample results" : "", window]
			.filter(Boolean)
			.join(" · ");
	if (detail.sampleResults || period) {
		periodText.textContent = caption(period);
	}
	for (const warning of detail.warnings ?? []) {
		part(results, "p", "warning", warning).setAttribute("role", "status");
	}
	if (!fields.length) {
		if (!detail.warnings?.length)
			part(results, "p", "warning", "No results to show yet.");
		return;
	}
	const picker = part(results, "div", "measures");
	picker.setAttribute("role", "group");
	picker.setAttribute("aria-label", "Performance metric");
	const figure = part(results, "div", "figure");
	const controls: HTMLButtonElement[] = [];
	function select(label: string) {
		for (const item of controls)
			item.setAttribute("aria-pressed", String(item.value === label));
		figure.replaceChildren();
		const days = series.find((item) => item.label === label)?.days;
		periodText.textContent = caption(
			days && !partial ? full.formatRange(date(7), date(13)) : period,
		);
		const value = totals.find((item) => item.label === label)?.value;
		const name = labels.get(label) ?? label;
		const title = part(figure, "div", "reading");
		title.setAttribute("aria-live", "polite");
		if (!days) {
			if (value !== undefined) part(title, "strong", "", number(value));
			part(title, "span", "unit", name.toLowerCase());
			return;
		}
		const earlier = days.slice(0, 7);
		const current = days.slice(7);
		const peakValue = Math.max(...days.map((n) => n ?? 0));
		const peak = days.indexOf(peakValue);
		const max = Math.max(1, peakValue);
		const legend = part(figure, "div", "legend");
		part(legend, "span", "now", short.formatRange(date(7), date(13)));
		part(legend, "span", "before", short.formatRange(date(0), date(6)));
		const plot = part(figure, "div", "plot");
		plot.setAttribute("role", "group");
		plot.setAttribute("aria-label", label + " by day");
		const readout = part(figure, "p", "readout");
		readout.setAttribute("role", "status");
		function describe(i: number) {
			const now = current[i],
				then = earlier[i];
			return (
				short.format(date(i + 7)) +
				" · " +
				(now === undefined ? "Unknown" : number(now)) +
				"   /   " +
				short.format(date(i)) +
				" · " +
				(then === undefined ? "Unknown" : number(then))
			);
		}
		function inspect(index: number) {
			for (const [i, bar] of Array.from(plot.children).entries())
				bar.setAttribute("aria-pressed", String(i === index));
			readout.textContent =
				index < 0 ? "Choose a day to compare both weeks." : describe(index);
		}
		if (partial) {
			part(title, "strong", "", number(peakValue));
			part(
				title,
				"span",
				"unit",
				name.toLowerCase() + " on " + short.format(date(peak)),
			);
		} else {
			const { firstSevenDays: prior, lastSevenDays: week } = weeks(days);
			const delta = week - prior;
			part(title, "strong", "", number(week));
			part(title, "span", "unit", name.toLowerCase());
			const sign = delta > 0 ? "+" : "";
			const percent = prior
				? (delta / prior).toLocaleString("en", {
						style: "percent",
						maximumFractionDigits: 1,
					})
				: "";
			part(
				title,
				"span",
				"change",
				delta === 0
					? "No change"
					: sign +
							number(delta) +
							(percent ? " (" + percent + ")" : "") +
							" vs prior week",
			);
		}
		for (let i = 0; i < 7; i++) {
			const day = part(plot, "button", "day");
			day.type = "button";
			day.setAttribute("aria-label", name + " · " + describe(i));
			day.onclick = () => inspect(i);
			day.onfocus = () => inspect(i);
			const pair = part(day, "span", "pair");
			for (const n of [earlier[i], current[i]]) {
				const bar = part(pair, "span", n === undefined ? "gap" : "bar");
				if (n !== undefined) bar.style.height = (100 * n) / max + "%";
			}
			part(day, "span", "weekday", weekday.format(date(i + 7)));
		}

		inspect(partial ? peak % 7 : -1);
	}
	for (const field of fields) {
		const name = labels.get(field.label) ?? field.label;
		const control = part(picker, "button", "metric", name);
		control.type = "button";
		control.value = field.label;
		control.title = field.label;
		control.onclick = () => select(field.label);
		controls.push(control);
	}
	const initial = charted ? series[0] : fields[0];
	if (initial) select(initial.label);
}
