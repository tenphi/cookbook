import { describe, expect, it } from "vitest";
import {
  parseMarkdown,
  readHeadingIdsMarker,
  serializeMarkdown,
} from "./index.js";

describe("Markdown metadata", () => {
  it("uses GitHub-compatible duplicate slugs and infers prose descriptions", () => {
    const parsed = parseMarkdown(
      "# API & usage\n\nThis paragraph is long enough to become the inferred page description.\n\n## API & usage\n",
    );
    expect(parsed.firstHeading).toBe("API & usage");
    expect(parsed.headings.map(({ slug }) => slug)).toEqual([
      "api--usage",
      "api--usage-1",
    ]);
    expect(parsed.description).toMatch(/^This paragraph/);
  });

  it("parses MDX imports without treating them as page prose", () => {
    const parsed = parseMarkdown(
      'import Demo from "./Demo.astro";\n\n# Component API\n\nA useful component description for the generated metadata.\n',
      { mdx: true },
    );

    expect(parsed.ast.children[0]?.type).toBe("mdxjsEsm");
    expect(parsed.firstHeading).toBe("Component API");
    expect(parsed.description).toMatch(/^A useful component/);
  });

  it("takes explicit IDs and legacy IDs out of heading text", () => {
    const parsed = parseMarkdown(
      [
        "## Install it",
        "## Change one state {#change-one-state #extending-vs-replacing-state-maps}",
        "## Install it",
        "## Étape suivante {#étape #step_2}",
        "## Price: $5 & more!",
      ].join("\n\n"),
    );
    expect(parsed.headings).toEqual([
      { depth: 2, line: 1, text: "Install it", slug: "install-it" },
      {
        depth: 2,
        line: 3,
        text: "Change one state",
        slug: "change-one-state",
        explicit: true,
        aliases: ["extending-vs-replacing-state-maps"],
      },
      // Explicit IDs leave the generated duplicate suffixes as they were.
      { depth: 2, line: 5, text: "Install it", slug: "install-it-1" },
      {
        depth: 2,
        line: 7,
        text: "Étape suivante",
        slug: "étape",
        explicit: true,
        aliases: ["step_2"],
      },
      { depth: 2, line: 9, text: "Price: $5 & more!", slug: "price-5--more" },
    ]);
    expect(parsed.invalidHeadingIds).toBeUndefined();
  });

  it("reports an ID block that is not a list of IDs and keeps its text", () => {
    const parsed = parseMarkdown(
      "# Title\n\n## Setup {#set up}\n\n## Use {#}\n",
    );
    expect(parsed.headings.map(({ text, slug }) => [text, slug])).toEqual([
      ["Title", "title"],
      ["Setup {#set up}", "setup-set-up"],
      ["Use {#}", "use-"],
    ]);
    expect(parsed.invalidHeadingIds).toEqual([
      { marker: "{#set up}", line: 3 },
      { marker: "{#}", line: 5 },
    ]);
  });

  it("reads ID blocks in MDX, where braces start expressions", () => {
    const body = [
      "# Title {#top}",
      "",
      "```md",
      "## Inside a fence {#not-an-id}",
      "```",
      "",
      "## Value {#value #old-value}",
      "",
      "Inline {1 + 1} stays an expression.",
    ].join("\n");
    const parsed = parseMarkdown(body, { mdx: true });
    expect(parsed.headings.map(({ slug, aliases }) => [slug, aliases])).toEqual(
      [
        ["top", undefined],
        ["value", ["old-value"]],
      ],
    );
    expect(parsed.ast.children.some((node) => node.type === "code")).toBe(true);
    expect(JSON.stringify(parsed.ast)).toContain(
      "## Inside a fence {#not-an-id}",
    );
    expect(
      parsed.ast.children.some(
        (node) =>
          node.type === "paragraph" &&
          node.children.some((child) => child.type === "mdxTextExpression"),
      ),
    ).toBe(true);
  });

  it("writes IDs back only for the renderer, escaped for MDX", () => {
    const markdown = parseMarkdown(
      "## Value {#value #old_value}\n\n## Plain\n",
    );
    expect(serializeMarkdown(markdown.ast, { headingIds: true })).toBe(
      "## Value {#value #old%5Fvalue}\n\n## Plain\n",
    );
    expect(serializeMarkdown(markdown.ast)).toBe("## Value\n\n## Plain\n");
    const mdx = parseMarkdown("## Value {#value}\n", { mdx: true });
    expect(serializeMarkdown(mdx.ast, { mdx: true, headingIds: true })).toBe(
      "## Value \\{#value\\}\n",
    );
  });

  it("writes a multi-line setext heading's IDs above its underline", () => {
    const { ast } = parseMarkdown(
      "First line\nsecond line {#two_lines}\n---\n",
    );
    const written = serializeMarkdown(ast, { headingIds: true });
    expect(written).toMatch(/^First line\nsecond line \{#two%5Flines\}\n-+\n$/);
    // The renderer parses the written heading back as a heading.
    expect(
      parseMarkdown(written).ast.children.map((node) => node.type),
    ).toEqual(["heading"]);
  });

  it("reads the written-back block from rendered heading text", () => {
    expect(readHeadingIdsMarker("Value {#value #input%2D%2Doutput}")).toEqual({
      text: "Value",
      ids: ["value", "input--output"],
    });
    expect(readHeadingIdsMarker("{#%5F%5Finit%5F%5F}")).toEqual({
      text: "",
      ids: ["__init__"],
    });
    expect(readHeadingIdsMarker("Set {x}")).toEqual({ text: "Set {x}" });
    expect(readHeadingIdsMarker("Bad {#a b}")).toEqual({ text: "Bad {#a b}" });
  });

  it("keeps punctuation in IDs from becoming emphasis", () => {
    const parsed = parseMarkdown("## Initialize {#init #__init__}\n");
    expect(parsed.headings).toEqual([
      expect.objectContaining({
        text: "Initialize",
        slug: "init",
        aliases: ["__init__"],
      }),
    ]);
    expect(
      parseMarkdown("## Bad {#*a*}\n").invalidHeadingIds?.[0]?.marker,
    ).toBe("{#*a*}");
  });

  it("escapes only real headings in Markdown", () => {
    // Raw HTML keeps its text, and an inline code span is no fence.
    const raw = parseMarkdown("<pre>\n## Shown {#raw_id}\n</pre>\n");
    expect(raw.headings).toEqual([]);
    expect(raw.ast.children[0]).toMatchObject({
      type: "html",
      value: "<pre>\n## Shown {#raw_id}\n</pre>",
    });
    for (const options of [{}, { mdx: true }])
      expect(
        parseMarkdown(
          "```js``` is inline code.\n\n## Initialize {#init #__init__}\n",
          options,
        ).headings,
      ).toEqual([
        expect.objectContaining({ slug: "init", aliases: ["__init__"] }),
      ]);
  });

  it("reads a long line of list markers in linear time", () => {
    const body = `{x}\n\n${"* ".repeat(30)}x\n\n\`\`\`\n${"- ".repeat(30)}\n\`\`\`\n`;
    for (const options of [{}, { mdx: true }]) {
      const start = performance.now();
      parseMarkdown(body, options);
      expect(performance.now() - start).toBeLessThan(1000);
    }
  });

  it("reads the ID of a Markdown heading deep in a list", () => {
    for (const body of [
      "- a\n  - b\n\n    ## Sub {#__init__}\n",
      "10. a\n\n    ## Sub {#__init__}\n",
    ])
      expect(parseMarkdown(body).headings).toEqual([
        expect.objectContaining({ text: "Sub", slug: "__init__" }),
      ]);
  });

  it("reads an ID the author escaped", () => {
    for (const options of [{}, { mdx: true }])
      expect(parseMarkdown("## Escaped {#a\\_b}\n", options).headings).toEqual([
        expect.objectContaining({ text: "Escaped", slug: "a_b" }),
      ]);
  });

  it.each([
    [
      "an indented heading in a component",
      "<div>\n    ## Inside {#inside}\n</div>",
    ],
    ["a blockquote", "> ## Inside {#inside}"],
    ["a list item", "- ## Inside {#inside}"],
    ["a setext heading", "Inside {#inside}\n---"],
    ["closing hashes", "## Inside {#inside} ##"],
  ])("reads an MDX heading ID in %s", (_name, body) => {
    const parsed = parseMarkdown(`${body}\n`, { mdx: true });
    expect(parsed.headings).toEqual([
      expect.objectContaining({ text: "Inside", slug: "inside" }),
    ]);
  });
});
