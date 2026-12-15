/**
 * dsh-sidebar-panel-buttons — browser half.
 *
 * The sidebar's global panel menu (`sidebar.panellist`: 插件 / 扩展管理 /
 * 定时任务 / IM …) is rendered by `@deepseek-ai/dsh-client-ui-sidebar` as a
 * vertical list of labelled rows: one `nav` holds one `<button>` per slot
 * entry, each carrying that entry's glyph plus its localized label. Newer
 * shells append a second launcher, 更多 / More, whose menu rows come from
 * `sidebar.panellist.actions`; the menu primitive wraps that button in its own
 * anchor span to place the portalled list, so it is a wrapped row rather than
 * a direct child of the `nav`. This plugin restyles exactly that region into a
 * single horizontal row of compact icon buttons, and contributes one row to
 * the shell's **General** settings page (设置 → 通用 / Settings → General) whose
 * one option switches between the compact row and the original labelled list.
 * Nothing is added to the sidebar itself: the choice lives in Settings and is
 * remembered per browser. The row registers into the shell-owned
 * `settings.general.item` list slot, so it sits beside the other general
 * preferences instead of owning a page of its own.
 *
 * Why a stylesheet instead of a slot occupant: the shell owns that region's
 * markup, and the slot it declares (`sidebar.panellist`) feeds the *glyph*
 * inside each row — there is no extension point for the row geometry itself.
 * So the plugin:
 *
 *   1. injects one `<style>` whose every rule is gated on
 *      `<html data-dsh-panel-buttons="row">`, so switching to "list" (or
 *      removing the attribute) restores the shipped sidebar untouched;
 *   2. tags the row container and its rows with its own
 *      `data-dsh-panel-*` attributes in a DOM scan, so no hashed CSS-module
 *      class name of the shell is part of the contract. The only shell facts
 *      relied on are stable ones: the renderer's own
 *      `data-slot="sidebar.panellist"` anchor inside every panel entry (the
 *      More launcher has none, so it is recognized as the direct child whose
 *      first button is the row), and the row's `aria-label` (the localized
 *      menu name), which becomes the tooltip that replaces the hidden label.
 *
 * The scan is O(rows) in steady state: the located `nav` is cached and only
 * re-located when it leaves the document, while a `MutationObserver` keeps the
 * tags in sync with panel registrations and with the sidebar's expand /
 * collapse (the labelled phase is what the stylesheet is gated on, so the
 * icon rail keeps its shipped geometry).
 */

window.__ModuleLoader__.load({
	id: "dsh-sidebar-panel-buttons",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		//#region lib/types/client/index.js
		/** Dictionary namespace owned by this plugin. */
		const NS = "sidebar-panel-buttons";
		/** `<style>` tag identity, so a reload replaces rather than stacks. */
		const CSS_ID = "dsh-sidebar-panel-buttons/sidebar-panel-buttons.css";
		/** Plugin attribution on the injected tag. */
		const PLUGIN_ID = "dsh-sidebar-panel-buttons";
		/** Browser-stored layout choice. */
		const STORAGE_KEY = "dsh-sidebar-panel-buttons:layout";
		/** Layout values: the compact row, and the shipped labelled list. */
		const MODE_ROW = "row";
		const MODE_LIST = "list";
		/** Document-level state the stylesheet is gated on. */
		const MODE_ATTR = "data-dsh-panel-buttons";
		const WIDE_ATTR = "data-dsh-panel-wide";
		/** Tags the DOM scan writes on the shell's own nodes. */
		const NAV_ATTR = "data-dsh-panel-nav";
		const ROW_ATTR = "data-dsh-panel-row";
		const WRAP_ATTR = "data-dsh-panel-row-wrap";
		const LABEL_ATTR = "data-dsh-panel-label";
		/** The row's trailing status cell (the row's `aria-describedby` target). */
		const TRAILING_ATTR = "data-dsh-panel-trailing";
		/** First / last compact row (`first`, `last`, or both), for the tooltip edges. */
		const EDGE_ATTR = "data-dsh-panel-edge";
		/**
		* The renderer's anchor inside every panel row: `ui-sidebar` renders one
		* `sidebar.panellist` outlet per entry (`{ only: id }`), so this attribute
		* identifies both the region and each of its rows without naming any of the
		* shell's hashed CSS-module classes.
		*/
		const PANEL_SLOT = '[data-slot="sidebar.panellist"]';
		/**
		* Panel-list layout. Kept as one plain string: the rules are read together,
		* and the long leading selector is the gate that makes the whole block
		* inert whenever the plugin is not in its compact mode.
		*/
		const CSS = `
/* ── panel list: one horizontal row of compact icon buttons ─────────────── */
html[data-dsh-panel-buttons='row'][data-dsh-panel-wide] nav[data-dsh-panel-nav] {
	box-sizing: border-box;
	flex-direction: row;
	flex-wrap: wrap;
	align-items: center;
	gap: 4px;
	padding-inline: 2px;
	margin-bottom: 8px;
}

/* The panel list's More launcher is wrapped in the menu primitive's anchor
   span (the menu measures it to place its portalled list), so the wrapper is
   kept as one compact flex item and the button inside it is the row. */
html[data-dsh-panel-buttons='row'][data-dsh-panel-wide] nav[data-dsh-panel-nav] > [data-dsh-panel-row-wrap] {
	box-sizing: border-box;
	display: flex;
	flex: 0 0 auto;
	align-items: center;
	justify-content: center;
	width: 36px;
	height: 36px;
	margin: 0;
	padding: 0;
}

html[data-dsh-panel-buttons='row'][data-dsh-panel-wide] nav[data-dsh-panel-nav] button[data-dsh-panel-row] {
	box-sizing: border-box;
	position: relative;
	flex: 0 0 auto;
	justify-content: center;
	gap: 0;
	width: 36px;
	height: 36px;
	min-height: 36px;
	margin: 0;
	padding: 0;
	border-radius: var(--dsw-radius-md);
}

/* A shell that offers a per-entry action (the unpin cell) renders it as a
   second button beside the row inside the entry cell. In the compact row that
   button would sit on top of the icon, so the cell keeps only its row; the
   action stays reachable from the More launcher's pinned list. */
html[data-dsh-panel-buttons='row'][data-dsh-panel-wide] nav[data-dsh-panel-nav] > [data-dsh-panel-row-wrap] > button:not([data-dsh-panel-row]) {
	display: none;
}

/* The label is what the tooltip below replaces; hover / active / focus fills
   and the focus ring stay the shell's own, because the shell's own class list
   on the row is untouched. */
html[data-dsh-panel-buttons='row'][data-dsh-panel-wide] nav[data-dsh-panel-nav] button[data-dsh-panel-row] > span[data-dsh-panel-label] {
	display: none;
}

/* The status cell keeps a reserved width while the shell lays the sidebar out
   expanded; inside the 36px row that width shoves the icon out of its square
   (the row centres its cells, so the icon starts left of the button). The
   compact row has no place for the cell, so it leaves the layout. */
html[data-dsh-panel-buttons='row'][data-dsh-panel-wide] nav[data-dsh-panel-nav] button[data-dsh-panel-row] > span[data-dsh-panel-trailing] {
	display: none;
}

/* Tooltip, built from the row's own aria-label (the localized menu name the
   shell keeps for the icon rail). It hangs below the row rather than beside
   it: the region sits at the top of a column whose workspace list is under
   it, and the sidebar column clips horizontal overflow. */
html[data-dsh-panel-buttons='row'][data-dsh-panel-wide] nav[data-dsh-panel-nav] button[data-dsh-panel-row]::after {
	content: attr(aria-label);
	position: absolute;
	top: calc(100% + 6px);
	left: 50%;
	z-index: 40;
	box-sizing: border-box;
	width: max-content;
	max-width: 220px;
	padding: 3px 7px;
	border-radius: var(--dsw-radius-sm);
	background: var(--dsw-alias-tooltip-bg);
	color: var(--dsw-static-neutral-bluish-00);
	font-size: 13px;
	font-weight: 400;
	line-height: 20px;
	letter-spacing: 0;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	pointer-events: none;
	opacity: 0;
	transform: translateX(-50%) translateY(-2px);
	transition: opacity 120ms var(--ds-ease-in-out), transform 120ms var(--ds-ease-in-out);
}

html[data-dsh-panel-buttons='row'][data-dsh-panel-wide] nav[data-dsh-panel-nav] button[data-dsh-panel-row]:is(:hover, :focus-visible)::after {
	opacity: 1;
	transform: translateX(-50%) translateY(0);
	transition-delay: 180ms;
}

/* Edge rows anchor the bubble to their own edge instead of centring it, so a
   long menu name cannot be clipped by the sidebar column. */
html[data-dsh-panel-buttons='row'][data-dsh-panel-wide] nav[data-dsh-panel-nav] button[data-dsh-panel-row][data-dsh-panel-edge~='first']::after {
	left: 0;
	transform: translateX(0) translateY(-2px);
}

html[data-dsh-panel-buttons='row'][data-dsh-panel-wide] nav[data-dsh-panel-nav] button[data-dsh-panel-row][data-dsh-panel-edge~='first']:is(:hover, :focus-visible)::after {
	transform: translateX(0) translateY(0);
}

html[data-dsh-panel-buttons='row'][data-dsh-panel-wide] nav[data-dsh-panel-nav] button[data-dsh-panel-row][data-dsh-panel-edge~='last']::after {
	left: auto;
	right: 0;
	transform: translateX(0) translateY(-2px);
}

html[data-dsh-panel-buttons='row'][data-dsh-panel-wide] nav[data-dsh-panel-nav] button[data-dsh-panel-row][data-dsh-panel-edge~='last']:is(:hover, :focus-visible)::after {
	transform: translateX(0) translateY(0);
}

@media (prefers-reduced-motion: reduce) {
	html[data-dsh-panel-buttons='row'][data-dsh-panel-wide] nav[data-dsh-panel-nav] button[data-dsh-panel-row]::after {
		transition: none;
	}
}

/* ── the General settings row ────────────────────────────────────────────
   Registered into the shell's own settings.general.item list, so it sits
   among the other general preferences. The row copies the shell's row module
   value for value (label block left, control right, 16px rhythm, closed by a
   0.5px hairline), which also means the shell's own rule
   [data-slot="settings.general.item"] > :last-child { border-bottom: none }
   drops the hairline for whichever row ends up last. The control is the shared
   SegmentedControl the shell uses for the same kind of either/or preference —
   this plugin adds no control of its own. */
.dshpb-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	gap: 24px;
	padding: 16px 0;
	border-bottom: 0.5px solid var(--dsw-alias-border-l2);
}

.dshpb-rowText {
	min-width: 0;
	flex: 1;
}

.dshpb-rowTitle {
	font-size: 14px;
	line-height: 20px;
}

.dshpb-rowHint {
	margin-top: 4px;
	color: var(--dsw-alias-label-secondary);
	font-size: 12px;
	line-height: 18px;
}
`;
		/**
		* Install the stylesheet once. A reload (HMR replaces the whole bundle)
		* finds the existing tag and adopts it instead of stacking a second copy.
		* @returns disposer removing the tag this call created, if any.
		*/
		function injectCss() {
			if (typeof document === "undefined") return () => {};
			const selector = "style[data-plugin-css=" + JSON.stringify(CSS_ID) + "]";
			if (document.querySelector(selector) !== null) return () => {};
			const tag = document.createElement("style");
			tag.dataset.plugin = PLUGIN_ID;
			tag.dataset.pluginCss = CSS_ID;
			tag.textContent = CSS;
			document.head.appendChild(tag);
			return () => {
				tag.remove();
			};
		}
		//#endregion
		//#region lib/types/client/layout.js
		/** Stored layout, read lazily so a blocked storage cannot break load. */
		let mode;
		/** Layout subscribers (`useSyncExternalStore`, plus the storage listener). */
		const modeListeners = new Set();
		/** Read the persisted layout, defaulting to the compact row. */
		function readStoredMode() {
			try {
				return window.localStorage.getItem(STORAGE_KEY) === MODE_LIST ? MODE_LIST : MODE_ROW;
			} catch {
				return MODE_ROW;
			}
		}
		/** Current layout; the first read consults storage. */
		function currentMode() {
			if (mode === undefined) mode = readStoredMode();
			return mode;
		}
		/** Notify layout subscribers, isolating one faulty consumer. */
		function notifyMode() {
			for (const listener of [...modeListeners]) try {
				listener();
			} catch (error) {
				console.error("[dsh-sidebar-panel-buttons] layout listener failed:", error);
			}
		}
		/** Publish the current layout on `<html>` — the stylesheet's only gate. */
		function paintMode() {
			document.documentElement.setAttribute(MODE_ATTR, currentMode());
		}
		/**
		* Switch layout, persist the choice, and notify.
		* @param next - target layout.
		* @param persist - whether the choice is written to browser storage.
		*/
		function publishMode(next, persist) {
			mode = next === MODE_LIST ? MODE_LIST : MODE_ROW;
			if (persist) try {
				window.localStorage.setItem(STORAGE_KEY, mode);
			} catch {}
			paintMode();
			notifyMode();
		}
		/** Subscribe to layout changes. */
		function subscribeMode(listener) {
			modeListeners.add(listener);
			return () => {
				modeListeners.delete(listener);
			};
		}
		/** Read the layout from a React render (React 18 store subscription). */
		const useMode = typeof react.useSyncExternalStore === "function" ? () => react.useSyncExternalStore(subscribeMode, currentMode, currentMode) : () => {
			const [value, setValue] = react.useState(currentMode);
			react.useEffect(() => subscribeMode(() => {
				setValue(currentMode());
			}), []);
			return value;
		};
		/** The located panel-list container, while it is still in the document. */
		let taggedNav = null;
		/** One scan per animation frame at most, whatever mutates. */
		let scheduled = false;
		/**
		* Locate the panel-list container through the renderer's own slot anchor.
		* @returns the `nav` holding the panel rows, or null when unmounted.
		*/
		function locatePanelNav() {
			const anchor = document.querySelector(PANEL_SLOT);
			return anchor === null ? null : anchor.closest("nav");
		}
		/** Drop this plugin's tags from a container that is going away. */
		function clearTags(nav) {
			nav.removeAttribute(NAV_ATTR);
			for (const node of nav.querySelectorAll("[" + ROW_ATTR + "]")) {
				node.removeAttribute(ROW_ATTR);
				node.removeAttribute(EDGE_ATTR);
			}
			for (const node of nav.querySelectorAll("[" + WRAP_ATTR + "]")) node.removeAttribute(WRAP_ATTR);
			for (const node of nav.querySelectorAll("[" + LABEL_ATTR + "]")) node.removeAttribute(LABEL_ATTR);
			for (const node of nav.querySelectorAll("[" + TRAILING_ATTR + "]")) node.removeAttribute(TRAILING_ATTR);
		}
		/**
		* Collect the panel rows in visual order.
		*
		* A shell may hand the `nav` its row buttons directly, but both current
		* shapes wrap them: a panel entry sits in the shell's own entry cell (which
		* also carries that entry's unpin action), and the panel list's More
		* launcher is the menu primitive's anchor (the primitive wraps it in a
		* `span` so it can measure the trigger and place the portalled list). The
		* scan therefore accepts a direct button and a direct element whose first
		* button child is the row; nothing deeper is traversed, because the region
		* itself owns its list and its menu is portalled out of it.
		* @param nav - located panel-list container.
		* @returns the row buttons, in DOM order.
		*/
		function panelRows(nav) {
			const rows = [];
			for (const child of Array.from(nav.children)) {
				if (child.tagName === "BUTTON") {
					rows.push(child);
					continue;
				}
				let button = null;
				for (const candidate of Array.from(child.children)) if (candidate.tagName === "BUTTON") {
					button = candidate;
					break;
				}
				if (button === null) {
					child.removeAttribute(WRAP_ATTR);
					continue;
				}
				child.setAttribute(WRAP_ATTR, "");
				rows.push(button);
			}
			return rows;
		}
		/**
		* The row's trailing status cell, when the shell renders one.
		*
		* A shell that lets plugins render panel status into a row adds a third
		* cell after the glyph and the label, and names it from the row's
		* `aria-describedby`. It is not a label: reading it as one would report the
		* expanded phase in the collapsed rail, where the shell renders no label at
		* all.
		* @param row - the row button.
		* @returns the trailing cell, or null when this shell has none.
		*/
		function trailingCell(row) {
			const described = row.getAttribute("aria-describedby");
			if (described === null || described === "") return null;
			for (const cell of Array.from(row.children)) if (cell.getAttribute("id") === described) return cell;
			return null;
		}
		/**
		* Tag the container's rows and report which phase they render in.
		*
		* A row is `button > span(glyph) > …[data-slot="sidebar.panellist"]`,
		* plus a second `span` holding the label whenever the shell renders the
		* expanded (labelled) sidebar — so a second cell *is* the shell's own
		* `wide` flag, and that is what the phase reports. Tagging the label cell —
		* rather than styling by class — is what lets the stylesheet hide it
		* without naming the shell's hashed class; a cell that carries no text is
		* left untagged, so nothing that could be the glyph is ever hidden.
		* @param nav - located panel-list container.
		* @returns whether the labelled (expanded) phase is rendered.
		*/
		function tagPanelNav(nav) {
			let wide = false;
			const rows = panelRows(nav);
			for (const row of rows) {
				row.setAttribute(ROW_ATTR, "");
				const anchor = row.querySelector(PANEL_SLOT);
				/* The glyph cell is the row's direct `span` child that *holds* the
				   panellist anchor — not `closest("span")`: the anchor sits inside
				   the shell's factory cell, which is itself a `span`, so the nearest
				   span ancestor is that cell and never the glyph. Skipping the wrong
				   cell would hide the icon instead of the label. */
				let glyph = null;
				if (anchor !== null) for (const cell of Array.from(row.children)) if (cell.tagName === "SPAN" && cell.contains(anchor)) {
					glyph = cell;
					break;
				}
				/* The More launcher has no such anchor (its glyph is the shell's
				   own icon), so fall back to the row's first `span`: the shell
				   renders the glyph cell before the optional label cell, and
				   skipping it keeps an icon-only row from being read as "labelled"
				   once the label is hidden. */
				if (glyph === null) for (const cell of Array.from(row.children)) if (cell.tagName === "SPAN") {
					glyph = cell;
					break;
				}
				const trailing = trailingCell(row);
				for (const cell of Array.from(row.children)) {
					if (cell === trailing) {
						cell.setAttribute(TRAILING_ATTR, "");
						continue;
					}
					if (cell.hasAttribute(TRAILING_ATTR)) cell.removeAttribute(TRAILING_ATTR);
					if (cell.tagName !== "SPAN" || cell === glyph) continue;
					wide = true;
					if (cell.textContent.trim() === "") {
						cell.removeAttribute(LABEL_ATTR);
						continue;
					}
					cell.setAttribute(LABEL_ATTR, "");
				}
			}
			/* The tooltip bubbles are aligned by row order, not by DOM position:
			   with the More launcher in a wrapper, "first/last child" of the nav no
			   longer names the row at either edge. */
			rows.forEach((row, index) => {
				const edges = [];
				if (index === 0) edges.push("first");
				if (index === rows.length - 1) edges.push("last");
				if (edges.length === 0) row.removeAttribute(EDGE_ATTR);
				else row.setAttribute(EDGE_ATTR, edges.join(" "));
			});
			return wide;
		}
		/**
		* Reconcile the tags with the live sidebar: the container can be replaced
		* (shell remount), its rows can come and go (plugins register their own
		* panel entries), and the labelled phase toggles with the sidebar's
		* expand / collapse.
		*/
		function syncPanelNav() {
			let nav = taggedNav;
			if (nav !== null && !nav.isConnected) {
				taggedNav = null;
				nav = null;
			}
			if (nav === null) {
				nav = locatePanelNav();
				if (nav === null) {
					document.documentElement.removeAttribute(WIDE_ATTR);
					return;
				}
				taggedNav = nav;
				nav.setAttribute(NAV_ATTR, "");
			}
			if (tagPanelNav(nav)) document.documentElement.setAttribute(WIDE_ATTR, "");
			else document.documentElement.removeAttribute(WIDE_ATTR);
		}
		/** Coalesce mutation bursts into one scan on the next frame. */
		function schedulePanelSync() {
			if (scheduled) return;
			scheduled = true;
			const run = () => {
				scheduled = false;
				try {
					syncPanelNav();
				} catch (error) {
					console.error("[dsh-sidebar-panel-buttons] panel list scan failed:", error);
				}
			};
			if (typeof window.requestAnimationFrame === "function") window.requestAnimationFrame(run);
			else window.setTimeout(run, 0);
		}
		//#endregion
		//#region lib/types/client/locales.js
		/** Simplified Chinese dictionary (the key-set source of truth). */
		const zh = {
			"title": "侧边栏面板菜单",
			"description": "侧边栏顶部的全局面板菜单（插件、扩展管理、定时任务、IM 等）如何排列。",
			"control": "面板菜单布局",
			"row": "按钮行",
			"list": "列表"
		};
		/** English dictionary, checked complete against the zh key set. */
		const en = {
			"title": "Sidebar panel menu",
			"description": "How the sidebar arranges its global panel menu (Plugins, Extensions, Scheduled tasks, IM, …).",
			"control": "Panel menu layout",
			"row": "Button row",
			"list": "List"
		};
		//#endregion
		//#region lib/types/client/PanelLayoutRow.js
		/**
		* Copy without the locale seat: the active language lives on
		* `<html lang>` (the locale plugin owns it), and the dictionaries are
		* already in this bundle, so a composition that never bound one still
		* reads in the right language.
		* @param key - dictionary key.
		* @returns the localized string, or the key itself when unknown.
		*/
		function fallbackLabel(key) {
			const language = String(document.documentElement.lang || navigator.language || "en").toLowerCase();
			const dictionary = language.startsWith("zh") ? zh : en;
			return dictionary[key] ?? key;
		}
		/**
		* The General settings row that owns the layout choice.
		*
		* It is one entry of the shell's `settings.general.item` list, rendered in
		* the order the shell sorts by, and it takes the shape every row in that
		* list takes: label block left, control right. The control is the shared
		* `SegmentedControl`, so the option reads like every other either/or
		* preference on the page.
		* @param props - slot props: `t` from this plugin's locale seat, when bound.
		* @returns the row element tree.
		*/
		function PanelLayoutRow(props) {
			const controlId = react.useId();
			const current = useMode();
			const t = typeof props.t === "function" ? props.t : fallbackLabel;
			return react_jsx_runtime.jsxs("div", {
				className: "dshpb-row",
				children: [react_jsx_runtime.jsxs("div", {
					className: "dshpb-rowText",
					children: [react_jsx_runtime.jsx("div", {
						className: "dshpb-rowTitle",
						children: t("title")
					}), react_jsx_runtime.jsx("div", {
						className: "dshpb-rowHint",
						children: t("description")
					})]
				}), react_jsx_runtime.jsx(_deepseek_ai_dsh_client_ui_primitives.SegmentedControl, {
					id: controlId,
					label: t("control"),
					value: current,
					options: [{
						value: MODE_ROW,
						label: t("row")
					}, {
						value: MODE_LIST,
						label: t("list")
					}],
					onChange: (next) => {
						publishMode(next, true);
					}
				})]
			});
		}
		//#endregion
		//#region lib/types/client/index.js
		/**
		* Install the layout: stylesheet, document state, DOM scan, General row.
		* @param ctx - client root context.
		*/
		function apply(ctx) {
			if (typeof document === "undefined") return;
			ctx.effect(() => injectCss(), "sidebar-panel-buttons: stylesheet");
			ctx.effect(() => {
				paintMode();
				const observer = new MutationObserver(schedulePanelSync);
				observer.observe(document.documentElement, {
					childList: true,
					subtree: true
				});
				schedulePanelSync();
				const onStorage = (event) => {
					if (event.key !== null && event.key !== STORAGE_KEY) return;
					mode = readStoredMode();
					paintMode();
					notifyMode();
				};
				window.addEventListener("storage", onStorage);
				return () => {
					observer.disconnect();
					window.removeEventListener("storage", onStorage);
					if (taggedNav !== null) {
						clearTags(taggedNav);
						taggedNav = null;
					}
					document.documentElement.removeAttribute(WIDE_ATTR);
				};
			}, "sidebar-panel-buttons: panel list");
			ctx.inject(["slots", "locale"], (child) => {
				child.effect(() => child.locale.register(NS, {
					zh,
					en
				}), "sidebar-panel-buttons: dictionaries");
				try {
					child.slots.inject("settings.general.item", () => child.slots.register({
						name: "settings.general.item",
						id: PLUGIN_ID,
						order: 12,
						locale: NS
					}, PanelLayoutRow));
				} catch (error) {
					console.error("[dsh-sidebar-panel-buttons] could not register the general settings row:", error);
				}
			});
		}
		/**
		* No hard service dependency: the mode gate, the stylesheet and the DOM
		* scan are pure browser work and must apply even while the client graph is
		* still coming up. The General settings row waits for its two seats on its
		* own.
		*/
		const inject = [];
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
