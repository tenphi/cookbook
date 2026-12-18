import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { parseMarkdown, serializeMarkdown } from "@tenphi/docs/markdown";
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
    // The body the graph writes back, rendered with smart punctuation on.
    const body = serializeMarkdown(
      parseMarkdown(
        [
          "## Change `one` state {#change-one-state #extending-vs-replacing-state-maps}",
          "",
          "## Plain",
          "",
          "## Braces {x}",
          "",
          "## Input & output {#io #input--output #__io__}",
        ].join("\n"),
      ).ast,
      { headingIds: true },
    );
    const { code, metadata } = await renderer.render(body, {
      frontmatter: {},
    });

    expect(code).toContain(
      '<h2 id="change-one-state"><span id="extending-vs-replacing-state-maps" data-heading-alias=""></span>Change <code>one</code> state</h2>',
    );
    expect(code).toContain('<h2 id="plain">Plain</h2>');
    expect(code).toContain('<h2 id="braces-x">Braces {x}</h2>');
    expect(code).toContain(
      '<h2 id="io"><span id="input--output" data-heading-alias=""></span><span id="__io__" data-heading-alias=""></span>Input &#x26; output</h2>',
    );
    expect(metadata.headings.map(({ slug }) => slug)).toEqual([
      "change-one-state",
      "plain",
      "braces-x",
      "io",
    ]);
    expect(metadata.headings[0]?.text).toBe("Change one state");
  });

  it("replaces a heading through Sätteri", () => {
    const heading: Node = {
      type: "element",
      tagName: "h3",
      properties: {},
      children: [{ type: "text", value: "Units {#units%5Fv2}" }],
    };
    let replacement: Node | undefined;
    satteriHeadingIds.element.visit(heading, {
      replaceNode: (_node, next) => {
        replacement = next as Node;
      },
    });
    expect(replacement).toEqual({
      ...heading,
      properties: { id: "units_v2" },
      children: [{ type: "text", value: "Units" }],
    });
  });
});
