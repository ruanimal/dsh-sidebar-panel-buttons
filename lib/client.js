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
		/** The panel entry id resolved from `sidebar.panellist`, for collapse state. */
		const ID_ATTR = "data-dsh-panel-id";
		/** Marks a row (and its entry cell) that the compact row does not show. */
		const HIDDEN_ATTR = "data-dsh-panel-hidden";
		/** First / last compact row (`first`, `last`, or both), for the tooltip edges. */
		const EDGE_ATTR = "data-dsh-panel-edge";
		/** Browser-stored set of panels the user collapsed into 更多. */
		const COLLAPSED_KEY = "dsh-sidebar-panel-buttons:collapsed";
		/** Context-menu target family for a compact panel row. */
		const CONTEXT_KIND = "dsh-sidebar-panel-buttons.row";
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

/* Rows the compact row leaves out: collapsed by the user, or waiting in 更多
   because the line is full. The attribute is written by the scan; the gate
   above still decides whether any of it applies (list mode or the rail keeps
   the shell's own layout). */
html[data-dsh-panel-buttons='row'][data-dsh-panel-wide] nav[data-dsh-panel-nav] > [data-dsh-panel-row-wrap][data-dsh-panel-hidden],
html[data-dsh-panel-buttons='row'][data-dsh-panel-wide] nav[data-dsh-panel-nav] > button[data-dsh-panel-row][data-dsh-panel-hidden] {
	display: none;
}

/* ── the 更多 menu's 已收起 section ────────────────────────────────────────
   One row per hidden panel, shaped like the shell's own More menu rows: the
   menu item carries the panel icon and label, and a pinned row keeps a pin
   button on its right edge to put the panel back into the button row. */
.dshpb-more {
	display: flex;
	flex-direction: column;
}

.dshpb-moreTitle {
	padding: 8px 10px 2px;
	color: var(--dsw-alias-label-tertiary);
	font-size: 12px;
	line-height: 18px;
}

.dshpb-moreRow {
	position: relative;
}

.dshpb-moreRow .dshpb-moreName {
	display: block;
	overflow-wrap: anywhere;
}

.dshpb-moreRow[data-dsh-panel-pinned] .dshpb-moreName {
	padding-right: 28px;
}

.dshpb-moreIcon {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	flex: none;
	width: 16px;
	height: 16px;
}

.dshpb-morePinAnchor {
	position: absolute;
	top: 0;
	bottom: 0;
	right: 6px;
	display: flex;
	align-items: center;
}

/* Two classes on purpose: the primitives' own size rule (padding and height)
   loads after this stylesheet and would otherwise win on equal specificity,
   squeezing the 14px pin glyph into the padding. */
.dshpb-moreRow .dshpb-morePin {
	width: 22px;
	height: 22px;
	padding: 0;
	color: var(--dsw-alias-label-tertiary);
}

@media (hover: hover) {
	.dshpb-moreRow:hover > div:first-child > button,
	.dshpb-moreRow .dshpb-morePin:hover {
		background-color: var(--dsw-alias-interactive-bg-hover);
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
		//#region collapse state
		/** Client services the collapse feature uses, once injected. */
		let slotsService = null;
		let localeService = null;
		/** The slots/locale child context the 更多 section registers through. */
		let actionsHost = null;
		let actionsDispose = null;
		/** The contextMenus service, when the shell mounts one. */
		let contextMenusService = null;
		/** Panels the user collapsed into 更多, read lazily so a blocked storage cannot break load. */
		let collapsed;
		/** Overflow rows computed by the current scan (never persisted). */
		let overflowIds = new Set();
		/** Snapshot the 更多 section renders from; replaced on change. */
		let hiddenSnapshot = { collapsed: new Set(), overflow: overflowIds, wide: false, mode: MODE_ROW };
		const hiddenListeners = new Set();
		/** Read the persisted collapsed ids, ignoring a malformed or blocked store. */
		function readStoredCollapsed() {
			try {
				const raw = window.localStorage.getItem(COLLAPSED_KEY);
				const parsed = raw === null ? [] : JSON.parse(raw);
				return new Set(Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : []);
			} catch {
				return new Set();
			}
		}
		/** Current collapse set; the first read consults storage. */
		function currentCollapsed() {
			if (collapsed === undefined) collapsed = readStoredCollapsed();
			return collapsed;
		}
		/** Notify 更多-menu subscribers, isolating one faulty consumer. */
		function notifyHidden() {
			for (const listener of [...hiddenListeners]) try {
				listener();
			} catch (error) {
				console.error("[dsh-sidebar-panel-buttons] collapse listener failed:", error);
			}
		}
		/** Publish the collapse snapshot when anything it carries changed. */
		function publishHidden() {
			const next = {
				collapsed: currentCollapsed(),
				overflow: overflowIds,
				wide: document.documentElement.hasAttribute(WIDE_ATTR),
				mode: currentMode()
			};
			if (next.collapsed === hiddenSnapshot.collapsed && next.overflow === hiddenSnapshot.overflow && next.wide === hiddenSnapshot.wide && next.mode === hiddenSnapshot.mode) return;
			hiddenSnapshot = next;
			notifyHidden();
		}
		/** Subscribe to the collapse snapshot. */
		function subscribeHidden(listener) {
			hiddenListeners.add(listener);
			return () => {
				hiddenListeners.delete(listener);
			};
		}
		/** Read the collapse snapshot from a React render. */
		const useHiddenState = typeof react.useSyncExternalStore === "function" ? () => react.useSyncExternalStore(subscribeHidden, () => hiddenSnapshot, () => hiddenSnapshot) : () => hiddenSnapshot;
		/**
		* Collapse or restore one panel, persist the choice, and rescan.
		* @param id - panel entry id.
		* @param next - true collapses into 更多, false pins back into the row.
		*/
		function setPanelCollapsed(id, next) {
			if (typeof id !== "string" || id === "") return;
			const current = currentCollapsed();
			if (next === current.has(id)) return;
			const set = new Set(current);
			if (next) set.add(id);
			else set.delete(id);
			collapsed = set;
			try {
				window.localStorage.setItem(COLLAPSED_KEY, JSON.stringify([...set]));
			} catch {}
			publishHidden();
			schedulePanelSync();
		}
		/** Localized string for this plugin's dictionary, with the language fallback. */
		function translate(key) {
			try {
				if (localeService !== null && typeof localeService.bind === "function") {
					const t = localeService.bind(NS);
					const value = t(key);
					if (typeof value === "string" && value !== key) return value;
				}
			} catch {}
			return fallbackLabel(key);
		}
		//#endregion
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
			for (const node of nav.querySelectorAll("[" + ID_ATTR + "]")) node.removeAttribute(ID_ATTR);
			for (const node of nav.querySelectorAll("[" + HIDDEN_ATTR + "]")) node.removeAttribute(HIDDEN_ATTR);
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
		* The shell's panel entries in the order it renders them, read from the
		* slot service rather than from the DOM so a row can be addressed by its
		* entry id.
		* @returns `{ id, order, label }` records, sorted by order.
		*/
		function panelEntries() {
			if (slotsService === null || typeof slotsService.entriesOfSlot !== "function") return [];
			let stored = [];
			try {
				stored = slotsService.entriesOfSlot("sidebar.panellist");
			} catch {
				return [];
			}
			const seen = new Set();
			const list = [];
			for (const entry of stored) {
				const options = entry !== null && entry !== undefined ? entry.options : undefined;
				const id = options !== null && options !== undefined ? options.id : undefined;
				if (typeof id !== "string" || seen.has(id)) continue;
				seen.add(id);
				const rawLabel = typeof options.label === "function" ? options.label() : options.label;
				list.push({
					id,
					order: typeof options.order === "number" ? options.order : 0,
					label: rawLabel ?? id
				});
			}
			return list.sort((a, b) => a.order - b.order);
		}
		/**
		* How many 36px cells fit on the compact row at the nav's current width.
		* @param nav - located panel-list container.
		* @returns the cell count, or 0 when the nav has no measurable width.
		*/
		function navCapacity(nav) {
			let width = typeof nav.clientWidth === "number" ? nav.clientWidth : 0;
			if (!(width > 0) && typeof nav.getBoundingClientRect === "function") width = nav.getBoundingClientRect().width || 0;
			if (!(width > 0)) return 0;
			let gap = 4;
			let inline = 4;
			try {
				const style = window.getComputedStyle(nav);
				const gapValue = parseFloat(style.columnGap || style.gap || "");
				if (Number.isFinite(gapValue)) gap = gapValue;
				const left = parseFloat(style.paddingLeft || "");
				const right = parseFloat(style.paddingRight || "");
				if (Number.isFinite(left) && Number.isFinite(right)) inline = left + right;
			} catch {}
			return Math.max(0, Math.floor((width - inline + gap) / (36 + gap)));
		}
		/**
		* Register or withdraw the 更多 section that lists the hidden panels.
		* @param need - whether anything is hidden from the compact row right now.
		*/
		function syncActionsSection(need) {
			if (need) {
				if (actionsDispose !== null || actionsHost === null) return;
				try {
					actionsDispose = actionsHost.slots.inject("sidebar.panellist.actions", () => actionsHost.slots.register({
						name: "sidebar.panellist.actions",
						id: PLUGIN_ID,
						order: 100,
						locale: NS
					}, PanelMoreSection));
				} catch (error) {
					console.error("[dsh-sidebar-panel-buttons] could not register the 更多 section:", error);
				}
				return;
			}
			if (actionsDispose === null) return;
			try {
				actionsDispose();
			} catch {}
			actionsDispose = null;
		}
		/**
		* Clear the scan's collapse output when there is no nav to scan.
		*/
		function resetPanelVisibility() {
			overflowIds = new Set();
			syncActionsSection(false);
			publishHidden();
		}
		/**
		* Resolve row ids and decide which rows the compact row keeps.
		*
		* Collapsed rows are always out of the row (while the compact row is the
		* active layout). Overflow rows are the tail that does not fit on the line;
		* they leave too and the 更多 section lists them.
		* @param nav - located panel-list container.
		* @param wide - whether the shell renders the expanded (labelled) phase.
		*/
		function applyPanelVisibility(nav, wide) {
			const rows = panelRows(nav);
			const entries = panelEntries();
			let cursor = 0;
			for (const row of rows) {
				if (row.getAttribute("aria-haspopup") !== null) {
					row.removeAttribute(ID_ATTR);
					continue;
				}
				const label = row.getAttribute("aria-label");
				let found = null;
				for (let index = cursor; index < entries.length; index += 1) {
					if (entries[index].label === label) {
						found = entries[index];
						cursor = index + 1;
						break;
					}
				}
				if (found === null) row.removeAttribute(ID_ATTR);
				else row.setAttribute(ID_ATTR, found.id);
			}
			const compact = currentMode() === MODE_ROW && wide;
			const collapsedNow = currentCollapsed();
			const nextOverflow = new Set();
			if (compact) {
				const capacity = navCapacity(nav);
				if (capacity > 0) {
					const moreLauncher = rows.some((row) => row.getAttribute("aria-haspopup") !== null);
					const visibleRows = rows.filter((row) => {
						if (row.getAttribute("aria-haspopup") !== null) return false;
						const id = row.getAttribute(ID_ATTR);
						return id === null || !collapsedNow.has(id);
					});
					let slots = capacity;
					if (moreLauncher || visibleRows.length > capacity) slots = capacity - 1;
					slots = Math.max(1, slots);
					for (const row of visibleRows.slice(slots)) {
						const id = row.getAttribute(ID_ATTR);
						if (id !== null) nextOverflow.add(id);
					}
				}
			}
			overflowIds = nextOverflow;
			for (const row of rows) {
				const id = row.getAttribute(ID_ATTR);
				const hidden = compact && id !== null && (collapsedNow.has(id) || overflowIds.has(id));
				const parent = row.parentNode;
				const wrapped = parent !== null && parent !== undefined && typeof parent.getAttribute === "function" && parent.getAttribute(WRAP_ATTR) !== null;
				if (hidden) {
					row.setAttribute(HIDDEN_ATTR, "");
					if (wrapped) parent.setAttribute(HIDDEN_ATTR, "");
				} else {
					row.removeAttribute(HIDDEN_ATTR);
					if (wrapped) parent.removeAttribute(HIDDEN_ATTR);
				}
			}
			const shownRows = rows.filter((row) => !row.hasAttribute(HIDDEN_ATTR));
			shownRows.forEach((row, index) => {
				const edges = [];
				if (index === 0) edges.push("first");
				if (index === shownRows.length - 1) edges.push("last");
				if (edges.length === 0) row.removeAttribute(EDGE_ATTR);
				else row.setAttribute(EDGE_ATTR, edges.join(" "));
			});
			for (const row of rows) if (row.hasAttribute(HIDDEN_ATTR)) row.removeAttribute(EDGE_ATTR);
			syncActionsSection(compact && (collapsedNow.size > 0 || overflowIds.size > 0));
			publishHidden();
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
					resetPanelVisibility();
					return;
				}
				taggedNav = nav;
				nav.setAttribute(NAV_ATTR, "");
			}
			const wide = tagPanelNav(nav);
			if (wide) document.documentElement.setAttribute(WIDE_ATTR, "");
			else document.documentElement.removeAttribute(WIDE_ATTR);
			applyPanelVisibility(nav, wide);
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
			"list": "列表",
			"more.title": "已收起",
			"more.pin": "固定到按钮行",
			"menu.collapse": "收起到更多",
			"menu.pluginsFixed": "插件入口不能收起"
		};
		/** English dictionary, checked complete against the zh key set. */
		const en = {
			"title": "Sidebar panel menu",
			"description": "How the sidebar arranges its global panel menu (Plugins, Extensions, Scheduled tasks, IM, …).",
			"control": "Panel menu layout",
			"row": "Button row",
			"list": "List",
			"more.title": "Hidden panels",
			"more.pin": "Pin to button row",
			"menu.collapse": "Collapse into More",
			"menu.pluginsFixed": "The Plugins entry stays pinned"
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
		//#region lib/types/client/PanelMoreSection.js
		/**
		* The 更多 menu's 已收起 section.
		*
		* Registered into the shell's `sidebar.panellist.actions` list slot while
		* something is hidden from the compact row: the user collapsed it, or the
		* line was full. A row opens its panel; a user-collapsed row also carries
		* the pin button that puts it back into the button row.
		* @param props - slot props: the menu's `entries` / `onOpen` / `onDismiss`,
		* this plugin's locale `t`, and the panel-icon factory renderer.
		* @returns the section element tree, or null when nothing is hidden.
		*/
		function PanelMoreSection(props) {
			const state = useHiddenState();
			if (state.mode !== MODE_ROW || !state.wide) return null;
			const entries = Array.isArray(props.entries) ? props.entries : [];
			const hidden = entries.filter((entry) => state.collapsed.has(entry.id) || state.overflow.has(entry.id));
			if (hidden.length === 0) return null;
			const t = typeof props.t === "function" ? props.t : fallbackLabel;
			return react_jsx_runtime.jsxs("div", {
				className: "dshpb-more",
				children: [react_jsx_runtime.jsx("div", {
					className: "dshpb-moreTitle",
					children: t("more.title")
				}), ...hidden.map((entry) => {
					const pinned = state.collapsed.has(entry.id);
					const icon = typeof props.renderFactorySlot === "function" ? props.renderFactorySlot("sidebar.panel.icon", {
						id: entry.id,
						size: 16,
						active: entry.active === true
					}) : null;
					return react_jsx_runtime.jsxs("div", {
						className: "dshpb-moreRow",
						"data-dsh-panel-pinned": pinned ? "" : void 0,
						children: [react_jsx_runtime.jsx(_deepseek_ai_dsh_client_ui_primitives.MenuItemButton, {
							current: entry.active === true,
							icon: react_jsx_runtime.jsx("span", {
								className: "dshpb-moreIcon",
								"aria-hidden": "true",
								children: icon
							}),
							onSelect: () => {
								if (typeof props.onDismiss === "function") props.onDismiss();
								if (typeof props.onOpen === "function") props.onOpen(entry.id);
							},
							children: react_jsx_runtime.jsx("span", {
								className: "dshpb-moreName",
								children: entry.label
							})
						}), pinned ? react_jsx_runtime.jsx("span", {
							className: "dshpb-morePinAnchor",
							children: react_jsx_runtime.jsx(_deepseek_ai_dsh_client_ui_primitives.Button, {
								size: "sm",
								role: "menuitem",
								className: "dshpb-morePin",
								"aria-label": t("more.pin"),
								onClick: () => {
									setPanelCollapsed(entry.id, false);
								},
								children: react_jsx_runtime.jsx(_deepseek_ai_dsh_client_ui_primitives.IconPinOutlineRegular, { size: 14 })
							})
						}) : null]
					}, entry.id);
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
					if (event.key === null || event.key === STORAGE_KEY) {
						mode = readStoredMode();
						paintMode();
						notifyMode();
						publishHidden();
					}
					if (event.key === null || event.key === COLLAPSED_KEY) {
						collapsed = readStoredCollapsed();
						publishHidden();
						schedulePanelSync();
					}
				};
				/**
				* Right-click on a compact panel row opens the shell's own context
				* menu with the collapse action. The row is the shell's button, so
				* the gesture is found by event delegation rather than through the
				* slot hook; the action itself still runs through the contextMenus
				* service, which owns the popup's look, focus and dismissal.
				*/
				const onContextMenu = (event) => {
					if (contextMenusService === null || currentMode() !== MODE_ROW) return;
					if (!document.documentElement.hasAttribute(WIDE_ATTR)) return;
					const target = event.target;
					const row = target !== null && target !== undefined && typeof target.closest === "function" ? target.closest("button[" + ROW_ATTR + "]") : null;
					if (row === null || row.closest("nav") !== taggedNav) return;
					if (row.getAttribute("aria-haspopup") !== null) return;
					const id = row.getAttribute(ID_ATTR);
					/* No id means this row is not one of the shell's panel entries
					   (the mapping failed); leave the browser's own menu alone. */
					if (id === null) return;
					event.preventDefault();
					contextMenusService.open({
						kind: CONTEXT_KIND,
						value: {
							id,
							label: row.getAttribute("aria-label") ?? id
						}
					}, {
						x: event.clientX,
						y: event.clientY
					});
				};
				window.addEventListener("storage", onStorage);
				document.addEventListener("contextmenu", onContextMenu);
				return () => {
					observer.disconnect();
					window.removeEventListener("storage", onStorage);
					document.removeEventListener("contextmenu", onContextMenu);
					if (taggedNav !== null) {
						clearTags(taggedNav);
						taggedNav = null;
					}
					document.documentElement.removeAttribute(WIDE_ATTR);
					resetPanelVisibility();
				};
			}, "sidebar-panel-buttons: panel list");
			ctx.inject(["slots", "locale"], (child) => {
				child.effect(() => child.locale.register(NS, {
					zh,
					en
				}), "sidebar-panel-buttons: dictionaries");
				slotsService = child.slots;
				localeService = child.locale;
				actionsHost = child;
				child.effect(() => () => {
					actionsHost = null;
					actionsDispose = null;
					slotsService = null;
					localeService = null;
				}, "sidebar-panel-buttons: collapse host");
				/* The first scan ran before this seat existed: with the entry list
				   now readable, rescan so rows get ids and an overflow already
				   computed can register its 更多 section. */
				schedulePanelSync();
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
			ctx.inject(["contextMenus"], (child) => {
				contextMenusService = child.contextMenus;
				child.effect(() => child.contextMenus.register({
					id: PLUGIN_ID,
					target: CONTEXT_KIND,
					order: 0,
					resolve: (target) => {
						if (target === null || target === undefined || typeof target !== "object") return [];
						const id = target.id;
						if (typeof id !== "string" || id === "") return [];
						if (id === "plugins") return [{
							id: "fixed",
							label: translate("menu.pluginsFixed"),
							disabled: true
						}];
						return [{
							id: "collapse",
							label: translate("menu.collapse"),
							run: () => setPanelCollapsed(id, true)
						}];
					}
				}), "sidebar-panel-buttons: context menu");
				child.effect(() => () => {
					contextMenusService = null;
				}, "sidebar-panel-buttons: context host");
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
