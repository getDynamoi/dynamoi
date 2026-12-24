import * as Clock from "effect/Clock";
import type * as Cause from "effect/Cause";
import * as Effect from "effect/Effect";
import * as Queue from "effect/Queue";
import * as Result from "effect/Result";
import { createWorkspaceReader } from "./access";
import {
	initialDenial,
	envelope,
	errorMessage,
	openLinkMessage,
	WorkspaceReadError,
} from "./boundary";
import {
	closedFortnight,
	artists,
	artistLabel,
	cursor,
	initialArtist,
	parseDeepLink,
	projectRecord,
	publicLink,
	selectedContext,
	text,
	UUID,
	type WorkspaceArtist,
	type WorkspaceRecord,
} from "./data";
import { createWorkspaceRenderer, type Page } from "./render";

import { updateWorkspaceModelContext } from "./sdk.adapter";
import { WorkspaceApp } from "./sdk";

export type WorkspaceAction = Effect.Effect<void, never, WorkspaceApp>;
export type ContextCommand = { epoch: number; text: string } | null;
/** Selection generations prevent old responses crossing artist, route and record boundaries. */
export function createWorkspaceView(
	root: HTMLElement,
	status: HTMLElement,
	contextQueue: Queue.Queue<ContextCommand, Cause.Done>,
	dispatch: (action: WorkspaceAction) => void,
) {
	const doc = root.ownerDocument;
	let roster: WorkspaceArtist[] = [];
	let rosterCursor: string | undefined;
	let rosterError: string | undefined;
	let artist: WorkspaceArtist | undefined;
	let tab: "campaign" | "smartlink" = "campaign";
	let page: Page = { loading: false, rows: [] };
	let detail: WorkspaceRecord | undefined;
	let selectedId: string | undefined;
	let detailLoading = false;
	let detailError: string | undefined;
	let shareMessage = "";
	let canRead = false;
	let canShare = false;
	let canOpen = false;
	let connected = false;
	let disposed = false;
	let initialized = false;
	let pageEpoch = 0;
	let detailEpoch = 0;
	let rosterEpoch = 0;
	let routeEpoch = 0;
	let targetEpoch = 0;
	let revoked = false;
	let shared = false;
	let incomingPath: unknown;
	const { node, button, renderList, renderDetail, renderArtistSelector } =
		createWorkspaceRenderer(doc);
	function showFeedback(message: string) {
		shareMessage = message;
		const feedback = root.querySelector(".feedback");
		if (feedback) feedback.textContent = message;
	}
	function clearShared() {
		shareMessage = "";
		if (shared) {
			Queue.offerUnsafe(contextQueue, null);
		}
	}
	const writeContext = Effect.fn("Workspace.writeContext")(function* (
		command: ContextCommand,
	) {
		if (command && (disposed || command.epoch !== detailEpoch)) {
			return;
		}
		const app = yield* WorkspaceApp;
		if (command) {
			// Once admitted, the host may apply this write even if its response fails.
			shared = true;
		}
		const result = yield* Effect.result(
			updateWorkspaceModelContext(app, {
				content: command ? [{ text: command.text, type: "text" }] : [],
			}),
		);
		const succeeded = Result.isSuccess(result);
		if (!command && succeeded) {
			shared = false;
		}
		if (disposed || (command && command.epoch !== detailEpoch)) {
			return;
		}
		if (command) {
			showFeedback(
				succeeded
					? "Added to this chat. Ask a question about it in your next message."
					: "Couldn’t add this to the chat. Ask Dynamoi about it by name.",
			);
		} else if (!succeeded) {
			shareMessage =
				"The host could not clear conversation context. Clear it in your host before continuing.";
			status.textContent = shareMessage;
		}
	});
	function invalidate(clearContext = true) {
		pageEpoch += 1;
		detailEpoch += 1;
		page = { loading: false, rows: [] };
		detail = undefined;
		selectedId = undefined;
		detailLoading = false;
		detailError = undefined;
		if (clearContext) {
			clearShared();
		}
	}
	const read = createWorkspaceReader(
		() => ({
			artistId: artist?.id,
			canRead,
			connected,
			disposed,
			targetEpoch,
		}),
		(message) => {
			targetEpoch += 1;
			routeEpoch += 1;
			rosterEpoch += 1;
			invalidate();
			canRead = false;
			canShare = false;
			roster = [];
			rosterCursor = undefined;
			artist = undefined;
			initialized = false;
			revoked = true;
			status.textContent = message;
			render();
		},
		(target, message) => {
			targetEpoch += 1;
			routeEpoch += 1;
			invalidate();
			roster = roster.filter((row) => row.id !== target);
			artist = undefined;
			incomingPath = undefined;
			status.textContent = message;
			render();
		},
	);
	const loadRoster = Effect.fn("Workspace.loadRoster")(function* () {
		const epoch = ++rosterEpoch;
		const result = yield* Effect.result(
			read("dynamoi_list_artists", {
				format: "json",
				limit: 50,
				...(rosterCursor ? { cursor: rosterCursor } : {}),
			}),
		);
		if (disposed || epoch !== rosterEpoch) {
			return;
		}
		if (Result.isFailure(result)) {
			rosterError = errorMessage(result.failure);
		} else {
			const data = result.success;
			const rows = artists(data.artists);
			if (!Array.isArray(data.artists) || rows.length !== data.artists.length) {
				rosterError =
					"This read returned an incomplete artist roster. Retry before treating it as complete.";
			} else {
				const ids = new Set(roster.map((row) => row.id));
				roster = [...roster, ...rows.filter((row) => !ids.has(row.id))];
				rosterCursor = cursor(data.nextCursor);
				rosterError = undefined;
			}
		}
		render();
	});
	const loadPage = Effect.fn("Workspace.loadPage")(function* (append = false) {
		if (!artist) {
			return;
		}
		const epoch = ++pageEpoch;
		const artistId = artist.id;
		const kind = tab;
		const previous = append ? page.rows : [];
		const next = append ? page.next : undefined;
		page = { loading: true, rows: previous };
		render();
		const result = yield* Effect.result(
			read(
				kind === "campaign"
					? "dynamoi_list_campaigns"
					: "dynamoi_list_smart_links",
				{
					artistId,
					format: "json",
					limit: 20,
					...(next ? { cursor: next } : {}),
				},
			),
		);
		if (disposed || epoch !== pageEpoch) {
			return;
		}
		if (Result.isFailure(result)) {
			page = {
				error: errorMessage(result.failure),
				loading: false,
				next,
				rows: previous,
			};
		} else {
			const data = result.success;
			const items = kind === "campaign" ? data.campaigns : data.smartLinks;
			const rows = (Array.isArray(items) ? items : [])
				.slice(0, 50)
				.flatMap((item) => projectRecord(kind, item, artistId) ?? []);
			const skipped = Array.isArray(items) ? items.length - rows.length : 1;
			const ids = new Set(previous.map((row) => row.id));
			page = {
				loading: false,
				next: cursor(data.nextCursor),
				...(skipped > 0
					? {
							warning:
								"Some records could not be displayed. Retry this read before treating this list as complete.",
						}
					: {}),
				rows: [...previous, ...rows.filter((row) => !ids.has(row.id))],
			};
		}
		render();
	});
	const chooseArtist = Effect.fn("Workspace.chooseArtist")(function* (
		value: WorkspaceArtist,
		clearContext = true,
	) {
		targetEpoch += 1;
		invalidate(clearContext);
		status.textContent = "";
		artist = value;
		detail = artistRecord(value);
		render();
		yield* loadPage();
	});
	const chooseInitialArtist = Effect.fn("Workspace.chooseInitialArtist")(
		function* (preserveContext = true) {
			const selected =
				preserveContext && shared
					? undefined
					: initialArtist(roster, rosterCursor);
			if (selected) {
				yield* chooseArtist(selected, !preserveContext);
			}
		},
	);
	const readRecord = Effect.fn("Workspace.readRecord")(function* (
		kind: "campaign" | "smartlink",
		id: string,
		artistId: string,
		epoch: number,
	) {
		const ownershipError = () =>
			new WorkspaceReadError({
				message:
					"This record is outside the selected artist. Choose it from an authorized artist.",
			});
		const dateRange = closedFortnight(yield* Clock.currentTimeMillis);
		const data = yield* read(
			kind === "campaign" ? "dynamoi_get_campaign" : "dynamoi_get_smart_link",
			kind === "campaign"
				? {
						campaignId: id,
						analyticsDateRange: dateRange,
						analyticsGranularity: "DAILY",
						format: "json",
						includeAnalytics: true,
					}
				: {
						format: "json",
						includeAnalytics: true,
						dateRange,
						granularity: "DAILY",
						playLinkId: id,
					},
		);
		if (disposed || epoch !== detailEpoch) {
			return;
		}
		if (data.artistId !== artistId || data.id !== id) {
			return yield* ownershipError();
		}
		return projectRecord(kind, data, artistId, "detail");
	});
	const chooseRecord = Effect.fn("Workspace.chooseRecord")(function* (
		kind: "campaign" | "smartlink",
		id: string,
	) {
		if (!(artist && UUID.test(id))) {
			return;
		}
		const epoch = ++detailEpoch;
		clearShared();
		detail = undefined;
		selectedId = id;
		detailLoading = true;
		detailError = undefined;
		render();
		const result = yield* Effect.result(readRecord(kind, id, artist.id, epoch));
		if (disposed || epoch !== detailEpoch) {
			return;
		}
		if (Result.isFailure(result)) {
			detailError = errorMessage(result.failure);
		} else if (result.success) {
			detail = result.success;
		} else {
			detailError = "This record could not be loaded.";
		}
		detailLoading = false;
		render();
	});
	function useInConversation() {
		if (!(detail && canShare) || disposed) {
			return;
		}
		Queue.offerUnsafe(contextQueue, {
			epoch: detailEpoch,
			text: selectedContext(detail),
		});
		showFeedback("Adding to chat…");
	}
	const route = Effect.fn("Workspace.route")(function* (
		value: unknown,
		clearContext = true,
	) {
		targetEpoch += 1;
		incomingPath = value;
		const epoch = ++routeEpoch;
		invalidate(clearContext);
		artist = undefined;
		render();
		const parsed = parseDeepLink(value);
		if (parsed === undefined) {
			detailError = "Unsupported workspace link.";
			render();
			return;
		}
		if (!(initialized && connected && canRead)) {
			return;
		}
		if (!parsed) {
			yield* chooseInitialArtist(!clearContext);
			return;
		}
		// Reauthorize incoming artist even when present in an earlier roster.
		const result = yield* Effect.result(
			read("dynamoi_list_artists", {
				artistId: parsed.artistId,
				format: "json",
			}),
		);
		if (disposed || epoch !== routeEpoch) {
			return;
		}
		if (Result.isFailure(result)) {
			detailError = errorMessage(result.failure);
			render();
			return;
		}
		const data = result.success;
		const name = text(data.name);
		if (data.id !== parsed.artistId || !name) {
			detailError = "This record could not be loaded.";
			render();
			return;
		}
		const selected = { id: parsed.artistId, name };
		if (!roster.some((row) => row.id === selected.id)) {
			roster = [...roster, selected];
		}
		tab = parsed.kind ?? "campaign";
		yield* chooseArtist(selected, clearContext);
		if (!disposed && epoch === routeEpoch && parsed.kind && parsed.id) {
			yield* chooseRecord(parsed.kind, parsed.id);
		}
	});
	const openPublicLink = Effect.fn("Workspace.openPublicLink")(function* () {
		const url = publicLink(detail?.url);
		const epoch = detailEpoch;
		if (!(url && canOpen && detail?.isPublic === true) || disposed) {
			return;
		}
		const message = yield* openLinkMessage(url);
		if (!disposed && epoch === detailEpoch) {
			showFeedback(message);
			const address = root.querySelector("details");
			if (address) address.open = true;
		}
	});
	const selectTab = Effect.fn("Workspace.selectTab")(function* (
		kind: "campaign" | "smartlink",
	) {
		routeEpoch += 1;
		incomingPath = undefined;
		invalidate();
		tab = kind;
		if (!artist) {
			render();
			return;
		}
		detail = artistRecord(artist);
		yield* loadPage();
	});
	const selectArtist = Effect.fn("Workspace.selectArtist")(function* (
		id: string,
	) {
		routeEpoch += 1;
		incomingPath = undefined;
		const selected = roster.find((row) => row.id === id);
		if (selected) {
			yield* chooseArtist(selected);
		}
	});
	function artistRecord(value: WorkspaceArtist): WorkspaceRecord {
		return {
			artistId: value.id,
			id: value.id,
			kind: "artist",
			name: value.name,
		};
	}
	function render() {
		if (disposed) {
			return;
		}
		let focus = (doc.activeElement as HTMLElement | null)?.dataset.focus;
		root.replaceChildren();
		if (!initialized) {
			root.append(
				node(
					"p",
					revoked
						? "Reconnect Dynamoi in your host, then reopen the workspace or use individual read tools."
						: connected
							? "Loading your artists…"
							: "If this view doesn’t load, ask Dynamoi for your results in chat.",
				),
			);
			return;
		}
		if (!(roster.length > 0 || rosterCursor)) {
			root.append(
				node("h2", "No artists available"),
				node(
					"p",
					"Add an artist in Dynamoi to see campaigns and Smart Links here.",
				),
			);
			return;
		}
		const { label, select } = renderArtistSelector(roster, artist?.id, canRead);
		select.onchange = () => dispatch(selectArtist(select.value));
		const artistBar = node("div");
		artistBar.className = "artist-bar";
		artistBar.append(label, select);
		root.append(artistBar);
		if (rosterCursor) {
			root.append(
				button("More artists", () => dispatch(loadRoster()), "artists-more"),
			);
		}
		if (rosterError) {
			root.append(
				node("p", rosterError),
				button("Retry artists", () => dispatch(loadRoster())),
			);
		}
		if (!canRead) {
			root.append(
				node("p", "Ask Dynamoi about your results directly in this chat."),
			);
			return;
		}
		const nav = node("nav");
		nav.setAttribute("aria-label", "Artist records");
		for (const [kind, title] of [
			["campaign", "Campaigns"],
			["smartlink", "Smart Links"],
		] as const) {
			const control = button(title, () => dispatch(selectTab(kind)), kind);
			control.setAttribute("aria-pressed", String(tab === kind));
			nav.append(control);
		}
		root.append(nav);
		const columns = node("div");
		columns.className = "columns";
		const selectRecord = (kind: "campaign" | "smartlink", id: string) =>
			dispatch(chooseRecord(kind, id));
		const list = renderList({
			chooseRecord: selectRecord,
			loadPage: (append) => dispatch(loadPage(append)),
			page,
			selectedId,
			tab,
		});
		const panel = renderDetail({
			artistName: artist ? artistLabel(artist, roster) : "",
			canOpen,
			canShare,
			chooseRecord: selectRecord,
			detail,
			detailError,
			detailLoading,
			openPublicLink: () => dispatch(openPublicLink()),
			selectedId,
			shareMessage,
			tab,
			useInConversation: () => dispatch(Effect.sync(useInConversation)),
		});
		if (selectedId) {
			const target = selectedId;
			const back = button(
				tab === "smartlink" ? "Smart Links" : "Campaigns",
				() => {
					if (disposed || target !== selectedId) return;
					detailEpoch += 1;
					selectedId = undefined;
					detailLoading = false;
					detailError = undefined;
					detail = artist ? artistRecord(artist) : undefined;
					clearShared();
					render();
					const row = Array.from(
						root.querySelectorAll<HTMLElement>(".row"),
					).find((item) => item.dataset.focus === target);
					(
						row ?? root.querySelector<HTMLElement>('[data-focus="' + tab + '"]')
					)?.focus();
				},
				"back-links",
			);
			columns.className = "release";
			back.className = "back";
			root.replaceChildren();
			columns.append(back, panel);
			if (focus === target) focus = "back-links";
		} else {
			if (artist) columns.append(list);
			else if (!detailError)
				columns.append(
					node("p", "Choose an artist to see their campaigns and Smart Links."),
				);
			if (detail || detailError || shareMessage) columns.append(panel);
		}
		root.append(columns);
		if (focus) {
			Array.from(root.querySelectorAll<HTMLElement>("[data-focus]"))
				.find((element) => element.dataset.focus === focus)
				?.focus();
		}
	}
	return {
		writeContext,
		// Pure teardown leaves the deliberate attachment with the host; target/auth changes clear it.
		dispose() {
			if (disposed) {
				return;
			}
			targetEpoch += 1;
			routeEpoch += 1;
			rosterEpoch += 1;
			pageEpoch += 1;
			detailEpoch += 1;
			disposed = true;
			root.replaceChildren();
		},
		hostContext: Effect.fn("Workspace.hostContext")(function* (
			context: Record<string, unknown>,
			hydration = false,
		) {
			if (context.theme === "dark" || context.theme === "light") {
				doc.documentElement.style.colorScheme = context.theme;
			}
			if (Object.hasOwn(context, "openai/modelContext")) {
				const attachment = context["openai/modelContext"];
				shared = attachment !== null && attachment !== undefined;
			}
			if (revoked) {
				clearShared();
			}
			if ((hydration || !connected) && shared) {
				incomingPath = undefined;
			} else if (Object.hasOwn(context, "openai/deepLink")) {
				yield* route(context["openai/deepLink"], !(hydration || !connected));
			}
		}),
		initial: Effect.fn("Workspace.initial")(function* (result: unknown) {
			targetEpoch += 1;
			rosterEpoch += 1;
			routeEpoch += 1;
			invalidate(false);
			artist = undefined;
			const response = envelope(result);
			const data = Result.isSuccess(response) ? response.success : undefined;
			const rows = artists(data?.artists);
			if (
				Array.isArray(data?.artists) &&
				data.artists.length <= 50 &&
				rows.length === data.artists.length
			) {
				roster = rows;
				rosterCursor = cursor(data.nextCursor);
				initialized = true;
				revoked = false;
				if (connected && canRead) {
					render();
					yield* incomingPath === undefined
						? chooseInitialArtist()
						: route(incomingPath);
					return;
				}
			} else {
				revoked = initialDenial(result) !== undefined;
				if (revoked) {
					clearShared();
				}
				initialized = false;
				roster = [];
				connected = false;
				canRead = false;
				canShare = false;
				status.textContent = Result.isFailure(response)
					? errorMessage(response.failure)
					: "This read returned an incomplete artist roster. Retry before treating this account as empty.";
			}
			render();
		}),
		setConnected: Effect.fn("Workspace.setConnected")(function* (
			readSupported: boolean,
			contextSupported: boolean,
			linksSupported: boolean,
		) {
			connected = true;
			canRead = readSupported;
			canShare = contextSupported;
			canOpen = linksSupported;
			if (!revoked) {
				status.textContent = shareMessage || "";
			}
			render();
			if (initialized && !artist && canRead) {
				yield* incomingPath === undefined
					? chooseInitialArtist()
					: route(incomingPath);
			}
		}),

		unsupported() {
			connected = false;
			canRead = false;
			canShare = false;
			invalidate(false);
			status.textContent =
				"Interactive apps are unavailable in this host. Use Dynamoi’s individual read tools.";
			render();
		},
	};
}
