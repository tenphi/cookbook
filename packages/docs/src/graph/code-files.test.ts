import { symlink } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { renderAgentMarkdown } from "../agent-markdown.js";
import { createDocsFixture } from "../testing/index.js";
import type { DocsDiagnostic } from "../types.js";
import { createDocsGraph } from "./index.js";

const brief = (diagnostics: DocsDiagnostic[]) =>
  diagnostics.map(({ code, file, line }) => `${code} ${file}:${line}`);

const field = [
  'import { tasty } from "@tenphi/tasty";',
  "",
  "export const Field = tasty({",
  "  styles: {",
  "    // #region hover",
  "    fill: { hovered: '#blue.12' },",
  "    label: `a ${'```'} fence`,",
  "    // #endregion hover",
  "  },",
  "});",
  "",
].join("\n");

describe("code fences from files", () => {
  it.each(["md", "mdx"])(
    "fills a %s fence from a tested file and its region",
    async (extension) => {
      const root = await createDocsFixture({
        [`docs/index.${extension}`]: [
          "# Home",
          "",
          '```tsx file="./examples/Field.tsx" region="hover" {1} title="Hover"',
          "```",
          "",
          '```file="./examples/Field.tsx"',
          "```",
        ].join("\n"),
        "docs/examples/Field.tsx": field,
      });
      const graph = await createDocsGraph({ root });

      expect(graph.diagnostics).toEqual([]);
      const home = graph.entryByRoute("/")!;
      expect(home.dependencies).toEqual([
        join(root, "docs/examples/Field.tsx"),
      ]);
      const exported = renderAgentMarkdown(home, graph.config);
      // The export stands alone: the excerpt as copied, with only the meta a
      // reader needs, and a fence long enough for the backticks inside.
      expect(exported).toContain(
        [
          '````tsx {1} title="Hover"',
          "fill: { hovered: '#blue.12' },",
          "label: `a ${'```'} fence`,",
          "````",
        ].join("\n"),
      );
      // The language comes from the file's extension.
      expect(exported).toContain(
        '````tsx\nimport { tasty } from "@tenphi/tasty";\n',
      );
      expect(exported).not.toContain("#region");
      expect(exported).not.toContain("file=");
      expect(home.transformedBody).not.toContain("file=");
    },
  );

  it("adds the whole file after the excerpt with full", async () => {
    const root = await createDocsFixture({
      "docs/index.md":
        '# Home\n\n```ts file="./examples/Field.tsx" region="hover" full\n```\n',
      "docs/examples/Field.tsx": field,
    });
    const graph = await createDocsGraph({ root });

    expect(graph.diagnostics).toEqual([]);
    const home = graph.entryByRoute("/")!;
    expect(home.transformedBody).toContain(
      '```ts title="docs/examples/Field.tsx" full-source\nimport { tasty }',
    );
    const exported = renderAgentMarkdown(home, graph.config);
    expect(exported).toContain('````ts title="docs/examples/Field.tsx"\n');
    expect(exported).not.toContain("full-source");
    expect(exported.match(/fill: \{ hovered/g)).toHaveLength(2);
  });

  it("names the page, the fence and the file in every error", async () => {
    const root = await createDocsFixture({
      "docs/index.md": [
        "# Home",
        "",
        '```ts file="./examples/Field.tsx" region="focus"',
        "```",
        "",
        '```ts file="./examples/Broken.ts" region="a"',
        "```",
        "",
        '```ts file="./examples/Twice.ts" region="a"',
        "```",
        "",
        '```ts file="./examples/Missing.ts"',
        "```",
        "",
        '```ts file="./examples/Field.tsx"',
        "const written = true;",
        "```",
        "",
        '```ts file="../../outside.ts"',
        "```",
        "",
        '```ts file="/etc/hosts"',
        "```",
        "",
        '```ts file="https://example.com/a.ts"',
        "```",
        "",
        "```ts file",
        "```",
        "",
        '```ts file="./examples/image.ts"',
        "```",
        "",
        '```ts file="./examples/Large.ts"',
        "```",
      ].join("\n"),
      "docs/examples/Field.tsx": field,
      "docs/examples/Broken.ts": "// #region a\nconst a = 1;\n",
      "docs/examples/Twice.ts":
        "// #region a\n1\n// #endregion\n// #region a\n2\n// #endregion\n",
      "docs/examples/image.ts": new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0]),
      "docs/examples/Large.ts": "x".repeat(2048),
    });
    const graph = await createDocsGraph({
      root,
      config: { build: { maxAssetBytes: 1024 } },
    });

    expect(brief(graph.diagnostics)).toEqual([
      "DOCS_CODE_REGION_NOT_FOUND docs/index.md:3",
      "DOCS_CODE_REGION_UNBALANCED docs/index.md:6",
      "DOCS_CODE_REGION_AMBIGUOUS docs/index.md:9",
      "DOCS_CODE_FILE_NOT_FOUND docs/index.md:12",
      "DOCS_CODE_FILE_CONFLICT docs/index.md:15",
      "DOCS_SOURCE_OUTSIDE_ROOT docs/index.md:19",
      "DOCS_CODE_FILE_INVALID docs/index.md:22",
      "DOCS_CODE_FILE_INVALID docs/index.md:25",
      "DOCS_CODE_FILE_INVALID docs/index.md:28",
      "DOCS_CODE_FILE_INVALID docs/index.md:31",
      "DOCS_CODE_FILE_INVALID docs/index.md:34",
    ]);
    expect(
      graph.diagnostics.every(({ severity }) => severity === "error"),
    ).toBe(true);
    expect(graph.diagnostics[0]).toMatchObject({
      message:
        "Code file ./examples/Field.tsx: no region is named focus; regions: hover.",
      related: [
        { file: "docs/examples/Field.tsx", message: "The included file." },
      ],
    });
    expect(graph.diagnostics[1]).toMatchObject({
      message: "Code file ./examples/Broken.ts:1: #region a is never closed.",
      related: [{ file: "docs/examples/Broken.ts", line: 1 }],
    });
    // A missing file is still watched, so creating it refreshes the page.
    expect(graph.entryByRoute("/")!.dependencies).toContain(
      join(root, "docs/examples/Missing.ts"),
    );
  });

  it("keeps a file a symbolic link leads outside the source root out", async () => {
    const outside = await createDocsFixture({
      "secret.ts": "const key = 1;\n",
    });
    const root = await createDocsFixture({
      "docs/index.md": '# Home\n\n```ts file="./linked.ts"\n```\n',
    });
    await symlink(join(outside, "secret.ts"), join(root, "docs/linked.ts"));
    const graph = await createDocsGraph({ root });

    expect(graph.diagnostics).toEqual([
      expect.objectContaining({
        code: "DOCS_SOURCE_OUTSIDE_ROOT",
        message: "Code file ./linked.ts links outside the page's source root.",
      }),
    ]);
    expect(graph.entryByRoute("/")!.transformedBody).not.toContain("key");
  });

  it("keeps a package's pages inside the package", async () => {
    const integrity = "sha512-code-files";
    const root = await createDocsFixture({
      "private.ts": "const token = 1;\n",
      ".cookbook/vendor/package/.cookbook-integrity": `${integrity}\n`,
      ".cookbook/vendor/package/package.json": JSON.stringify({
        name: "fixture-package",
        version: "1.2.3",
      }),
      ".cookbook/vendor/package/README.md": [
        "# Package",
        "",
        '```ts file="./examples/use.ts"',
        "```",
        "",
        '```ts file="../../../private.ts"',
        "```",
      ].join("\n"),
      ".cookbook/vendor/package/examples/use.ts": "use();\n",
    });
    const graph = await createDocsGraph({
      root,
      config: { content: { sources: [{ package: "fixture-package" }] } },
      lock: {
        schemaVersion: 1,
        sources: [
          {
            requested: "fixture-package",
            resolved: "fixture-package@1.2.3",
            registry: "https://registry.npmjs.org/",
            integrity,
            vendored: ".cookbook/vendor/package",
          },
        ],
      },
    });

    expect(graph.diagnostics.map(({ code }) => code)).toEqual([
      "DOCS_SOURCE_OUTSIDE_ROOT",
    ]);
    const body = graph.entryByRoute("/")!.transformedBody;
    expect(body).toContain("```ts\nuse();\n```");
    expect(body).not.toContain("token");
  });
});
