import { renderResults } from "./results";
import {
	artistLabel,
	type WorkspaceArtist,
	type WorkspaceRecord,
} from "./data";
import { mountFanPreview } from "./fan-preview";
export type Page = {
	rows: WorkspaceRecord[];
	next?: string | undefined;
	loading: boolean;
	error?: string;
	warning?: string;
};
export function createWorkspaceRenderer(doc: Document) {
	function node<K extends keyof HTMLElementTagNameMap>(
		tag: K,
		value?: string,
	): HTMLElementTagNameMap[K] {
		const element = doc.createElement(tag);
		if (value !== undefined) {
			element.textContent = value;
		}
		return element;
	}
	function button(label: string, action: () => void, key?: string) {
		const element = node("button", label);
		element.type = "button";
		element.onclick = action;
		if (key) {
			element.dataset.focus = key;
		}
		return element;
	}
	function symbol(kind: "campaign" | "smartlink" | "next" | "open" | "chat") {
		const paths = {
			campaign: "M3 10v5h4l3 6h3l-2-6 8 3V5L7 10H3Zm4 0v5m15-5v3",
			smartlink:
				"M10 13a5 5 0 0 0 7 .5l3-3a5 5 0 0 0-7-7l-1.8 1.8M14 11a5 5 0 0 0-7-.5l-3 3a5 5 0 0 0 7 7l1.8-1.8",
			next: "M9 6l6 6-6 6",
			open: "M6 18 18 6M6 6h12v12",
			chat: "M20 13a5 5 0 0 1-5 5h-5l-6 3v-5a5 5 0 0 1-1-3V8a5 5 0 0 1 5-5h7a5 5 0 0 1 5 5v5ZM8 10.5h7M11.5 7v7",
		};
		const ns = "http://www.w3.org/2000/svg";
		const icon = doc.createElementNS(ns, "svg");
		icon.setAttribute("viewBox", "0 0 24 24");
		icon.setAttribute("aria-hidden", "true");
		const path = doc.createElementNS(ns, "path");
		path.setAttribute("d", paths[kind]);
		icon.append(path);
		return icon;
	}
	function identity(row: WorkspaceRecord) {
		if (row.kind === "smartlink") return row.isPublic ? "Public" : "Not public";
		return (row.status ?? "")
			.replaceAll("_", " ")
			.toLowerCase()
			.replace(/^./, (letter) => letter.toUpperCase());
	}
	function medium(row: WorkspaceRecord) {
		if (row.kind === "smartlink") return "Smart Link";
		return row.campaignType === "YOUTUBE"
			? "YouTube campaign"
			: row.campaignType === "SMART_CAMPAIGN"
				? "Smart Campaign"
				: "Campaign";
	}
	function artwork(row: WorkspaceRecord) {
		const slot = node("span");
		slot.className = "sleeve";
		slot.append(symbol(row.kind === "campaign" ? "campaign" : "smartlink"));
		if (row.artwork) {
			const img = node("img");
			img.alt = "";
			img.referrerPolicy = "no-referrer";
			img.onload = () => slot.replaceChildren(img);
			img.src = row.artwork;
		}
		return slot;
	}
	function renderList({
		page,
		tab,
		selectedId,
		loadPage,
		chooseRecord,
	}: {
		page: Page;
		tab: "campaign" | "smartlink";
		selectedId?: string | undefined;
		loadPage: (append?: boolean) => void;
		chooseRecord: (kind: "campaign" | "smartlink", id: string) => void;
	}) {
		const list = node("section");
		list.setAttribute(
			"aria-label",
			tab === "campaign" ? "Campaign list" : "Smart Link list",
		);
		list.setAttribute("aria-busy", String(page.loading));
		if (page.loading) {
			list.append(node("p", "Loading…"));
		}
		if (page.error) {
			const error = node("p", page.error);
			error.setAttribute("role", "alert");
			list.append(
				error,
				button("Try again", () => loadPage(page.rows.length > 0)),
			);
		}
		if (!(page.loading || page.error || page.warning || page.rows.length > 0)) {
			list.append(
				node(
					"p",
					tab === "campaign"
						? "No campaigns for this artist."
						: "No Smart Links for this artist.",
				),
			);
		}
		if (page.warning) {
			const warning = node("p", page.warning);
			warning.setAttribute("role", "alert");
			list.append(
				warning,
				button("Try again", () => loadPage()),
			);
		}
		const rows = node("ul");
		rows.className = "rows";
		for (const row of page.rows) {
			const li = node("li");
			const item = button("", () => chooseRecord(tab, row.id), row.id);
			item.className = "row";
			const info = node("span");
			info.append(
				node("strong", row.name),
				node(
					"small",
					tab === "smartlink"
						? identity(row)
						: [medium(row), identity(row)].filter(Boolean).join(" · "),
				),
			);
			item.append(artwork(row), info, symbol("next"));
			item.setAttribute("aria-current", String(row.id === selectedId));
			li.append(item);
			rows.append(li);
		}
		list.append(rows);
		if (page.next) {
			const more = button(
				tab === "campaign" ? "More campaigns" : "More Smart Links",
				() => loadPage(true),
				"records-more",
			);
			more.disabled = page.loading;
			more.className = "more";
			list.append(more);
		}
		return list;
	}
	function renderArtistSelector(
		roster: WorkspaceArtist[],
		artistId: string | undefined,
		canRead: boolean,
	) {
		const label = node("label", "Artist");
		label.htmlFor = "artist-selector";
		const select = node("select");
		select.id = "artist-selector";
		select.dataset.focus = "artist";
		select.disabled = !canRead;
		if (!artistId) {
			const option = node("option", "Choose an artist");
			option.value = "";
			option.selected = true;
			select.append(option);
		}
		for (const row of roster) {
			const option = node("option", artistLabel(row, roster));
			option.value = row.id;
			option.selected = row.id === artistId;
			select.append(option);
		}
		return { label, select };
	}
	function renderDetail({
		artistName,
		detailLoading,
		detailError,
		selectedId,
		tab,
		detail,
		shareMessage,
		canShare,
		canOpen,
		openPublicLink,
		chooseRecord,
		useInConversation,
	}: {
		artistName: string;
		detailLoading: boolean;
		detailError?: string | undefined;
		selectedId?: string | undefined;
		tab: "campaign" | "smartlink";
		detail?: WorkspaceRecord | undefined;
		shareMessage: string;
		canShare: boolean;
		canOpen: boolean;
		openPublicLink: () => void;
		chooseRecord: (kind: "campaign" | "smartlink", id: string) => void;
		useInConversation: () => void;
	}) {
		const layout = node("section");
		const panel = node("div");
		layout.append(panel);
		layout.className = "detail";
		layout.setAttribute("aria-label", "Selected record");
		layout.setAttribute("aria-busy", String(detailLoading));
		if (detailLoading) {
			panel.append(node("p", "Loading results…"));
		}
		if (detailError) {
			const error = node("p", detailError);
			error.setAttribute("role", "alert");
			panel.append(error);
			if (selectedId) {
				panel.append(
					button("Retry details", () => chooseRecord(tab, selectedId ?? "")),
				);
			}
		}
		if (detail) {
			const isArtist = detail.kind === "artist";
			if (!isArtist) {
				const heading = node("div");
				heading.className = "identity";
				const copy = node("div");
				copy.append(
					node("h1", detail.name),
					node("p", artistName),
					node(
						"small",
						[medium(detail), identity(detail)].filter(Boolean).join(" · "),
					),
				);
				heading.append(artwork(detail), copy);
				layout.prepend(heading);
				renderResults(panel, detail);
			}
			if (detail.preview && detail.url) {
				layout.classList.add("with-preview");
				const preview = node("section");
				preview.className = "fan-preview";
				preview.setAttribute(
					"aria-label",
					"Fan page preview for " + detail.name,
				);
				preview.append(node("h2", "Fan preview"));
				mountFanPreview(preview, detail.preview);
				preview.append(
					node(
						"p",
						"Preview only. Visits don’t count. Service order, artwork and videos may vary on the public page.",
					),
				);
				const choices = node("div");
				choices.className = "switcher";
				choices.setAttribute("role", "group");
				choices.setAttribute("aria-label", "Smart Link view");
				const show = (fan: boolean) => {
					layout.classList.toggle("show-fan", fan);
					fanPage.setAttribute("aria-pressed", String(fan));
					results.setAttribute("aria-pressed", String(!fan));
				};
				const fanPage = button("Fan page", () => show(true), "fan");
				const results = button("Results", () => show(false), "results");
				choices.append(results, fanPage);
				layout.insertBefore(choices, panel);
				layout.append(preview);
				show(false);
			}
			const actions = node("div");
			actions.className = "actions";
			if (canShare) {
				const share = button(
					isArtist
						? "Add artist to chat"
						: detail.metrics?.length
							? "Add results to chat"
							: detail.kind === "campaign"
								? "Add campaign to chat"
								: "Add link to chat",
					useInConversation,
					"share",
				);
				share.prepend(symbol("chat"));
				actions.append(share);
			} else if (!isArtist)
				panel.append(
					node(
						"p",
						"Ask about this by name in chat. This app can’t attach it here.",
					),
				);
			if (detail.url) {
				if (canOpen) {
					const link = button("Open fan page", openPublicLink, "open-link");
					link.append(symbol("open"));
					actions.append(link);
				}
				const address = node("details");
				const summary = node("summary", "Public link");
				const url = node("p", detail.url);
				url.className = "url";
				address.append(summary, url);
				address.open = !canOpen;
				panel.append(actions, address);
			} else panel.append(actions);
		}
		const feedback = node("p", shareMessage);
		feedback.className = "feedback";
		feedback.setAttribute("role", "status");
		panel.append(feedback);
		return layout;
	}
	return { button, node, renderArtistSelector, renderDetail, renderList };
}
