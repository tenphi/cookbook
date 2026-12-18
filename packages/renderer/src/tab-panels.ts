import { fromHtml } from "hast-util-from-html";
import { toHtml } from "hast-util-to-html";

type Node = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

export interface TabItem {
  /** The key that ties the tab to its panel. */
  key: string;
  /** The tab's text, from the panel's `label`. */
  label: string;
}

/**
 * Key the `Tab` panels among a `Tabs`' rendered children, in order, so the
 * server renders a tab for each one. Nested tabs and other content stay as
 * they are.
 */
export function keyTabPanels(html: string): { html: string; tabs: TabItem[] } {
  const tree = fromHtml(html, { fragment: true }) as unknown as Node;
  const tabs: TabItem[] = [];
  for (const node of tree.children ?? []) {
    const label = node.properties?.dataTabLabel;
    if (typeof label !== "string") continue;
    const key = String(tabs.length);
    node.properties!.dataKey = key;
    tabs.push({ key, label });
  }
  return {
    html: toHtml(tree as unknown as Parameters<typeof toHtml>[0]),
    tabs,
  };
}
