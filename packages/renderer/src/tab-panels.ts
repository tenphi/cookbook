import { fromHtml } from "hast-util-from-html";

export interface TabItem {
  /** The key that ties the tab to its panel. */
  key: string;
  /** The tab's text, from the panel's `label`. */
  label: string;
}

/**
 * Key the `Tab` panels among a `Tabs`' rendered children, in order, so the
 * server renders a tab for each one. Only each panel's start tag changes:
 * nested tabs and other content stay byte for byte as rendered, which a
 * parse and serialize would not keep (a `<pre>`'s leading newline).
 */
export function keyTabPanels(html: string): { html: string; tabs: TabItem[] } {
  const tabs: TabItem[] = [];
  let keyed = "";
  let from = 0;
  for (const node of fromHtml(html, { fragment: true }).children) {
    if (node.type !== "element") continue;
    const label = node.properties.dataTabLabel;
    const start = node.position?.start.offset;
    if (typeof label !== "string" || start === undefined) continue;
    const key = String(tabs.length);
    const at = start + 1 + node.tagName.length;
    keyed += `${html.slice(from, at)} data-key="${key}"`;
    from = at;
    tabs.push({ key, label });
  }
  return { html: keyed + html.slice(from), tabs };
}
