import { readHeadingIdsMarker } from "@tenphi/docs/markdown";

type HastNode = {
  type: string;
  value?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

type SatteriContext = {
  replaceNode(node: Readonly<HastNode>, replacement: HastNode): void;
};

const headings = ["h1", "h2", "h3", "h4", "h5", "h6"];

/**
 * Apply the explicit heading IDs the graph writes back as a trailing
 * `{#id #old-id}` block: the first becomes the heading's `id`, and each legacy
 * ID an empty anchor inside the heading, so old links still land on it. Runs
 * before Astro's own heading IDs, which keep an `id` that is already set.
 */
export function rehypeHeadingIds() {
  return (tree: HastNode): void => visit(tree);
}

/** Sätteri adapter for Astro's default Markdown processor. */
export const satteriHeadingIds = {
  name: "cookbook:heading-ids",
  element: {
    filter: headings,
    visit(node: Readonly<HastNode>, context: SatteriContext): void {
      const replacement = headingWithIds(node as HastNode);
      if (replacement) context.replaceNode(node, replacement);
    },
  },
};

function visit(parent: HastNode): void {
  if (!parent.children) return;
  for (const [index, child] of parent.children.entries()) {
    const replacement = headingWithIds(child);
    if (replacement) parent.children[index] = replacement;
    else visit(child);
  }
}

function headingWithIds(node: HastNode): HastNode | undefined {
  if (node.type !== "element" || !headings.includes(node.tagName ?? "")) return;
  const children = node.children ?? [];
  const last = children.at(-1);
  if (last?.type !== "text" || !last.value) return;
  const { text, ids } = readHeadingIdsMarker(last.value);
  if (!ids) return;
  const [id, ...aliases] = ids;
  const rest = text.replace(/[ \t]+$/, "");
  return {
    ...node,
    properties: { ...node.properties, id },
    children: [
      ...aliases.map((alias) => ({
        type: "element",
        tagName: "span",
        properties: { id: alias, dataHeadingAlias: "" },
        children: [],
      })),
      ...children.slice(0, -1),
      ...(rest ? [{ ...last, value: rest }] : []),
    ],
  };
}
