import { describe, expect, it } from "vitest";
import { rehypePageAffordances } from "./rehype-page-affordances.js";

describe("Markdown page affordances", () => {
  it("wraps ordinary code blocks with an accessible copy control", () => {
    const tree = {
      type: "root",
      children: [
        {
          type: "element",
          tagName: "pre",
          properties: { dataLanguage: "ts" },
          children: [
            {
              type: "element",
              tagName: "code",
              properties: {},
              children: [{ type: "text", value: "const answer = 42;" }],
            },
          ],
        },
      ],
    };

    rehypePageAffordances()(tree);

    expect(tree.children[0]).toMatchObject({
      tagName: "cookbook-code-block",
      properties: {
        dataElement: "MarkdownCodeBlock",
      },
      children: [
        { tagName: "pre" },
        {
          tagName: "button",
          properties: {
            dataElement: "CopyButton",
            dataCopyCode: "",
            ariaLabel: "Copy code",
            title: "Copy code",
          },
          children: [
            {
              tagName: "span",
              properties: {
                dataElement: "CopyIcon",
                dataCopyIcon: "",
                ariaHidden: "true",
              },
            },
          ],
        },
      ],
    });
  });

  it("does not add a copy control to rendered Mermaid input", () => {
    const pre = {
      type: "element",
      tagName: "pre",
      properties: { dataLanguage: "mermaid" },
      children: [
        {
          type: "element",
          tagName: "code",
          properties: {},
          children: [{ type: "text", value: "flowchart LR" }],
        },
      ],
    };
    const tree = { type: "root", children: [pre] };

    rehypePageAffordances()(tree);

    expect(tree.children[0]).toBe(pre);
  });

  it("carries line marks to the block and puts a whole included file in a disclosure", () => {
    const code = (properties: Record<string, unknown>) => ({
      type: "element",
      tagName: "pre",
      properties,
      children: [
        {
          type: "element",
          tagName: "code",
          properties: {},
          children: [{ type: "text", value: "const x = 1;" }],
        },
      ],
    });
    const tree = {
      type: "root",
      children: [
        code({
          "data-language": "ts",
          "data-diff": "",
          "data-line-marks": "",
        }),
        code({
          "data-language": "ts",
          "data-full-source": "docs/examples/Field.ts",
        }),
      ],
    };

    rehypePageAffordances()(tree);

    expect(tree.children[0]).toMatchObject({
      tagName: "cookbook-code-block",
      properties: { dataDiff: "", dataLineMarks: "" },
    });
    expect(tree.children[1]).toMatchObject({
      tagName: "details",
      children: [
        {
          tagName: "summary",
          children: [
            {
              tagName: "code",
              children: [{ type: "text", value: "docs/examples/Field.ts" }],
            },
          ],
        },
        {
          tagName: "cookbook-code-block",
          properties: { dataDiff: undefined, dataLineMarks: undefined },
          children: [{ tagName: "pre" }, { tagName: "button" }],
        },
      ],
    });
  });
});
