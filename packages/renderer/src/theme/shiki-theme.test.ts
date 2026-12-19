import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { describe, expect, it } from "vitest";
import { cookbookShikiConfig } from "./shiki-theme.js";

async function render(markdown: string) {
  const renderer = await createMarkdownProcessor({
    syntaxHighlight: "shiki",
    shikiConfig: cookbookShikiConfig(),
  });
  return renderer.render(markdown, { frontmatter: {} });
}

describe("Cookbook Shiki theme", () => {
  it("colors complete Bash placeholder names consistently", async () => {
    const markdown = [
      "```bash",
      "akno plan show <plan-id>",
      "akno dream status --run <run-id>",
      "```",
    ].join("\n");
    const { code } = await render(markdown);

    expect(code).toMatch(
      /data-syntax-string="">plan-i<\/span><span data-syntax-string="">d<\/span>/,
    );
    expect(code).toMatch(
      /data-syntax-string="">run-i<\/span><span data-syntax-string="">d<\/span>/,
    );
  });

  it.each(["tsx", "mdx"])(
    "maps TSX markup in %s fences to distinct semantic colors",
    async (language) => {
      const markdown = [
        `\`\`\`${language}`,
        'import { Card } from "@tenphi/cookbook/components";',
        "",
        '<Card title="Package-first">Text</Card>',
        "```",
      ].join("\n");
      const { code } = await render(markdown);

      expect(code).toContain('<span data-syntax-keyword="">import</span>');
      expect(code).toContain(
        '<span data-syntax-string="">@tenphi/cookbook/components</span>',
      );
      expect(code).toContain('<span data-syntax-function="">Card</span>');
      expect(code).toContain('<span data-syntax-property=""> title</span>');
      expect(code).toContain(
        '<span data-syntax-string="">Package-first</span>',
      );
      expect(code).toContain('<span data-syntax-punctuation="">&#x3C;</span>');
    },
  );

  it("marks diff insertions and deletions without treating file headers as changes", async () => {
    const markdown = [
      "```diff",
      "--- a/colors.ts",
      "+++ b/colors.ts",
      '-const tone = "old";',
      '+const tone = "new";',
      " const stable = true;",
      "```",
    ].join("\n");
    const { code } = await render(markdown);

    expect(code).toContain('data-diff=""');
    expect(code).not.toMatch(/<(?!pre\b)[^>]*\sclass=/);
    expect(code).toMatch(/data-deleted=""[^>]*>.*-.*old/);
    expect(code).toMatch(/data-inserted=""[^>]*>.*\+.*new/);
    expect(code).not.toMatch(
      /data-(?:inserted|deleted)=""[^>]*>.*(?:a|b)\/colors\.ts/,
    );
    expect(code).toContain("data-red-text");
    expect(code).toContain("data-green-text");
  });

  it("marks, inserts and deletes lines that fence meta names in any language", async () => {
    const markdown = [
      '```ts {1} ins={2} del={3} title="Field"',
      "const marked = 1;",
      "const added = 2;",
      "const removed = 3;",
      "const plain = 4;",
      "```",
    ].join("\n");
    const { code } = await render(markdown);

    expect(code).toContain('data-diff=""');
    expect(code).toContain('data-line-marks=""');
    const lines = code.match(/<span[^>]*data-element="Line"[^>]*>/g) ?? [];
    expect(lines).toHaveLength(4);
    expect(lines[0]).toContain("data-marked");
    expect(lines[1]).toContain("data-inserted");
    expect(lines[2]).toContain("data-deleted");
    expect(lines[3]).not.toMatch(/data-(?:marked|inserted|deleted)/);
    expect(code).not.toContain("data-full-source");
  });

  it("keeps a diff fence's own +/- markers when meta also marks a line", async () => {
    const { code } = await render("```diff {2}\n-old\n+new\n```");
    expect(code).toContain('data-diff=""');
    expect(code).not.toContain("data-line-marks");
    expect(code).toMatch(/data-deleted=""[^>]*>.*-.*old/);
    expect(code).toMatch(/data-marked=""[^>]*data-inserted=""/);
  });

  it("flags the whole file the graph adds after an excerpt", async () => {
    const { code } = await render(
      '```ts title="docs/examples/Field.ts" full-source\nconst x = 1;\n```',
    );
    expect(code).toContain('data-full-source="docs/examples/Field.ts"');
    expect(code).not.toContain("data-diff");
  });

  it("emits modifiers for foreground, background and italic tokens without inline CSS", async () => {
    const { code } = await render(
      "```ts\n// commentary\nconst value = 2;\n```",
    );
    expect(code).not.toMatch(/\sstyle=/);
    expect(code).toContain("data-syntax-bg");
    expect(code).toContain("data-syntax-italic");
  });

  it("rejects custom transformer styles with a customization hint", async () => {
    const renderer = await createMarkdownProcessor({
      shikiConfig: cookbookShikiConfig({
        transformers: [
          {
            span(node: { properties: Record<string, unknown> }) {
              node.properties.style = "color:red";
            },
          },
        ],
      }),
    });
    await expect(
      renderer.render("```js\nconst x=1;\n```", { frontmatter: {} }),
    ).rejects.toThrow("theme.styles.SyntaxHighlight");
  });

  it.each(["class", "className"])(
    "rejects authored token %s properties with a modifier hint",
    async (classProperty) => {
      const renderer = await createMarkdownProcessor({
        shikiConfig: cookbookShikiConfig({
          transformers: [
            {
              span(node: { properties: Record<string, unknown> }) {
                node.properties[classProperty] = "consumer-token";
              },
            },
          ],
        }),
      });
      await expect(
        renderer.render("```js\nconst x=1;\n```", { frontmatter: {} }),
      ).rejects.toThrow("Use semantic data modifiers");
    },
  );

  it.each(["class", "className"])(
    "preserves %s hooks that identify a custom code root",
    async (classProperty) => {
      const renderer = await createMarkdownProcessor({
        shikiConfig: cookbookShikiConfig({
          transformers: [
            {
              pre(node: { properties: Record<string, unknown> }) {
                node.properties[classProperty] =
                  classProperty === "class"
                    ? `${node.properties.class} custom-code-root`
                    : "custom-code-root";
              },
            },
          ],
        }),
      });
      const { code } = await renderer.render("```js\nconst x=1;\n```", {
        frontmatter: {},
      });
      expect(code).toContain('class="tasty-code custom-code-root"');
      expect(code).not.toMatch(/<span[^>]*\sclass=/);
    },
  );

  it("preserves consumer languages and transformers", () => {
    const transformer = { name: "consumer" };
    const config = cookbookShikiConfig({
      langs: ["yaml"],
      transformers: [transformer],
    });

    expect(config.langs).toEqual(["yaml", "tsx"]);
    expect(config.transformers).toEqual([
      transformer,
      expect.objectContaining({ name: "cookbook:bash-placeholders" }),
      expect.objectContaining({ name: "cookbook:diff-lines" }),
      expect.objectContaining({ name: "cookbook:tasty-modifiers" }),
    ]);
  });
});
