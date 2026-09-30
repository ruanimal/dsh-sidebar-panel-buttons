/**
 * dsh-sidebar-panel-buttons — host half.
 *
 * The plugin is browser-only: the sidebar's panel menu is layout, and layout
 * lives in the Web client. This half exists so a profile can mount the package
 * as an ordinary loader row, which is also how
 * `@deepseek-ai/dsh-client-modules` discovers the package's `dsh.client`
 * declaration and serves `lib/client.js` to the browser.
 *
 * There is deliberately no configuration: the layout switch is the runtime
 * control (see the client half), and its choice is stored in the browser.
 */

/** No host-side behaviour; the row only carries the client declaration. */
function apply() {}

export { apply };
