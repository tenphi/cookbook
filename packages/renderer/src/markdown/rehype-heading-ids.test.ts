import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { describe, expect, it } from "vitest";
import { rehypeHeadingIds, satteriHeadingIds } from "./rehype-heading-ids.js";

type Node = {
  type: string;
  value?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

describe("Markdown heading IDs", () => {
  it("applies the graph's IDs before Astro generates its own", async () => {
    const renderer = await createMarkdownProcessor({
      syntaxHighlight: false,
      rehypePlugins: [rehypeHeadingIds],
    });
    const { code, metadata } = await renderer.render(
      [
        "## Change `one` state {#change-one-state #extending-vs-replacing-state-maps}",
        "",
        "## Plain",
        "",
        "## Braces {x}",
      ].join("\n"),
      { frontmatter: {} },
    );

    expect(code).toContain(
      '<h2 id="change-one-state"><span id="extending-vs-replacing-state-maps" data-heading-alias=""></span>Change <code>one</code> state</h2>',
    );
    expect(code).toContain('<h2 id="plain">Plain</h2>');
    expect(code).toContain('<h2 id="braces-x">Braces {x}</h2>');
    expect(metadata.headings.map(({ slug }) => slug)).toEqual([
      "change-one-state",
      "plain",
      "braces-x",
    ]);
    expect(metadata.headings[0]?.text).toBe("Change one state");
  });

  it("replaces a heading through Sätteri", () => {
    const heading: Node = {
      type: "element",
      tagName: "h3",
      properties: {},
      children: [{ type: "text", value: "Units {#units}" }],
    };
    let replacement: Node | undefined;
    satteriHeadingIds.element.visit(heading, {
      replaceNode: (_node, next) => {
        replacement = next as Node;
      },
    });
    expect(replacement).toEqual({
      ...heading,
      properties: { id: "units" },
      children: [{ type: "text", value: "Units" }],
    });
  });
});
