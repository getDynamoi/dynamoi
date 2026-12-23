import * as Option from "effect/Option";
import type { FanPreview } from "./data";

const origin = "https://streamit.fm";
const mark = /^\/assets\/service-logos\/[\w-]+\.(?:svg|png)$/;
const artwork =
	/^https:\/\/media\.(?:streamit\.fm|dynamoi\.com)\/artwork\/[\w./-]+$/;
const tags = new Set([
	"main",
	"section",
	"header",
	"div",
	"h1",
	"h2",
	"p",
	"span",
	"nav",
	"a",
	"img",
	"button",
	"svg",
	"path",
	"circle",
	"rect",
	"details",
	"summary",
	"strong",
	"small",
	"time",
	"br",
]);
const attributes = new Set([
	"class",
	"alt",
	"width",
	"height",
	"opacity",
	"hidden",
	"data-service-logo",
	"viewBox",
	"stroke-width",
	"stroke-linecap",
	"stroke-linejoin",
	"d",
	"x",
	"y",
	"cx",
	"cy",
	"r",
	"rx",
]);

// The transport is untrusted. Parse in a disconnected template, reduce to display
// elements and literal colors, then move nodes without a second HTML parse.
function panelContent(html: string) {
	if (/<\/?template/iu.test(html)) return;
	const parsed = new DOMParser().parseFromString(
		`<template>${html}</template>`,
		"text/html",
	);
	const template = parsed.querySelector("template");
	if (!template) return;
	for (const element of template.content.querySelectorAll("*")) {
		if (!tags.has(element.localName)) {
			element.remove();
			continue;
		}
		const style = element.getAttribute("style") ?? "";
		const src = element.getAttribute("src") ?? "";
		for (const { name, value } of Array.from(element.attributes)) {
			if (
				attributes.has(name) ||
				((name === "fill" || name === "stroke") &&
					/^(?:none|currentColor|#[a-f0-9]+)$/i.test(value))
			)
				continue;
			element.removeAttribute(name);
		}
		if (element.localName === "img") {
			if (mark.test(src) || (artwork.test(src) && !src.includes(".."))) {
				element.addEventListener("error", () => {
					(
						element.closest(".cinematic-cover") ??
						element.closest(".artwork") ??
						element
					).remove();
				});
				element.setAttribute("referrerpolicy", "no-referrer");
				element.setAttribute("src", src.startsWith("/") ? origin + src : src);
			} else element.remove();
		}
		if (element instanceof HTMLElement) {
			for (const [_, name, value] of style.matchAll(
				/(--service-[\w-]+):([^;]+)/g,
			)) {
				if (
					name &&
					value &&
					/^(?:#[a-f0-9]+|rgba?\([0-9,. ]+\)|[\w-]+)$/i.test(value)
				)
					element.style.setProperty(name, value);
			}
			const logo = /^--service-logo-url:url\('([^']+)'\)$/.exec(style)?.[1];
			if (logo && mark.test(logo))
				element.style.setProperty(
					"--service-logo-url",
					`url("${origin}${logo}")`,
				);
		}
	}
	return template.content.querySelector(".release-panel")
		? template.content
		: undefined;
}

/** Use Streamit's actual stylesheet in an isolated subtree. No nested website or fan interactions. */
export function mountFanPreview(container: HTMLElement, preview: FanPreview) {
	const doc = container.ownerDocument;
	const status = doc.createElement("p");
	status.setAttribute("role", "status");
	status.textContent = "Loading fan preview…";
	const host = doc.createElement("div");
	host.inert = true;
	host.hidden = true;
	const shadow = host.attachShadow({ mode: "closed" });
	const link = doc.createElement("link");
	link.rel = "stylesheet";
	link.referrerPolicy = "no-referrer";
	link.href = origin + preview.stylesheet;
	const stage = doc.createElement("body");
	stage.className = "theme-" + preview.theme;
	for (const [_, name, value] of preview.variables.matchAll(
		/(color-scheme|--play-[\w-]+):\s*([^;]+)/g,
	)) {
		if (
			name &&
			value &&
			/^(?:light|dark|transparent|#[a-f0-9]+|rgba?\([0-9,. ]+\))$/i.test(value)
		)
			stage.style.setProperty(name, value);
	}
	const content = Option.getOrUndefined(
		Option.liftThrowable(panelContent)(preview.panel),
	);
	if (!content) {
		status.textContent =
			"This host could not display the preview. You can still check the results.";
		container.append(status);
		return;
	}
	stage.append(content);
	const style = doc.createElement("style");
	style.textContent =
		"body{display:block;isolation:isolate;position:relative;overflow:hidden;margin:0;min-height:0;min-block-size:0;--play-accent-text:var(--play-accent);background:var(--play-bg);color:var(--play-fg)}main{padding:16px 12px}";
	link.onload = () => {
		host.hidden = false;
		status.remove();
	};
	link.onerror = () => {
		status.textContent =
			"Preview unavailable here. Open the public Smart Link to see the fan page.";
	};
	shadow.append(link, style, stage);
	container.append(status, host);
}
