import { fromHtml } from "hast-util-from-html";
import { toHtml } from "hast-util-to-html";

type Node = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
  /** A `<template>`'s contents. */
  content?: Node;
  value?: string;
};

export interface ExampleSource {
  /** The fence's `title`, else its language. */
  label: string;
  /** The code block, and the whole-file disclosure that follows an excerpt. */
  html: string;
}

/**
 * Split an Example's rendered children: each top-level code block becomes a
 * source panel labeled by its fence's `title` (else its language), a
 * whole-file disclosure joins the excerpt before it, and everything else is
 * the outcome, in the author's order.
 */
export function splitExample(html: string): {
  outcome: string;
  sources: ExampleSource[];
} {
  const outcome: Node[] = [];
  const sources: Array<{ label: string; nodes: Node[] }> = [];
  const tree = fromHtml(html, { fragment: true }) as unknown as Node;
  for (const node of tree.children ?? []) {
    const pre = codeBlockPre(node);
    if (!pre) {
      if (node.type !== "text" || node.value?.trim()) outcome.push(node);
      continue;
    }
    const fullSource = pre.properties?.dataFullSource;
    const previous = sources.at(-1);
    // Code tabs copy the open tab, so a block's own copy control goes.
    removeCopyButtons(node);
    if (
      node.tagName === "details" &&
      typeof fullSource === "string" &&
      previous
    )
      previous.nodes.push(node);
    else
      sources.push({
        label: String(
          pre.properties?.dataTitle ?? pre.properties?.dataLanguage ?? "Code",
        ),
        nodes: [node],
      });
  }
  return {
    outcome: serialize(outcome),
    sources: sources.map(({ label, nodes }) => ({
      label,
      html: serialize(nodes),
    })),
  };
}

// A Cookbook code block, bare or in the disclosure that holds a whole file.
// Any other disclosure is the author's own, and stays in the outcome.
function codeBlockPre(node: Node): Node | undefined {
  const block =
    node.tagName === "details"
      ? node.children?.find((child) => child.tagName === "cookbook-code-block")
      : node;
  const pre =
    block?.tagName === "cookbook-code-block"
      ? block.children?.find((child) => child.tagName === "pre")
      : undefined;
  if (
    node.tagName === "details" &&
    typeof pre?.properties?.dataFullSource !== "string"
  )
    return undefined;
  return pre;
}

function removeCopyButtons(node: Node): void {
  if (!node.children) return;
  node.children = node.children.filter(
    (child) =>
      !(
        child.tagName === "button" &&
        child.properties?.dataCopyCode !== undefined
      ),
  );
  for (const child of node.children) removeCopyButtons(child);
}

function serialize(nodes: Node[]): string {
  for (const node of nodes) keepLeadingNewline(node);
  return toHtml({ type: "root", children: nodes } as Parameters<
    typeof toHtml
  >[0]);
}

// Parsing drops the newline that opens a `<pre>`, `<listing>` or `<textarea>`,
// and the serializer writes none back, so a second one would be lost when the
// browser parses the result.
const LEADING_NEWLINE = new Set(["pre", "listing", "textarea"]);

function keepLeadingNewline(node: Node): void {
  const first = node.children?.[0];
  if (
    LEADING_NEWLINE.has(node.tagName ?? "") &&
    first?.type === "text" &&
    first.value?.startsWith("\n")
  )
    first.value = `\n${first.value}`;
  for (const child of node.children ?? []) keepLeadingNewline(child);
  if (node.content) keepLeadingNewline(node.content);
}
