import { describe, expect, it } from "vitest";
import { renderAgentMarkdown } from "../agent-markdown.js";
import { createDocsFixture } from "../testing/index.js";
import type { DocsDiagnostic } from "../types.js";
import { createDocsGraph } from "./index.js";

const codes = (diagnostics: DocsDiagnostic[]) =>
  diagnostics.map(({ code, severity }) => `${severity} ${code}`);

describe("stable heading IDs", () => {
  it("leads legacy IDs to the canonical one in every kind of link", async () => {
    const root = await createDocsFixture({
      "docs/index.md": [
        "# Home",
        "",
        "- [Relative](./dsl.mdx#extending-vs-replacing-state-maps)",
        "- [Route](/dsl?tab=1#extending-vs-replacing-state-maps)",
        "- [Canonical](./dsl.mdx#change-one-state)",
        "- [Encoded](./dsl.mdx#%C3%A9tape-old)",
      ].join("\n"),
      "docs/dsl.mdx": [
        "# DSL",
        "",
        "See [below](#extending-vs-replacing-state-maps).",
        "",
        "## Change one state {#change-one-state #extending-vs-replacing-state-maps}",
        "",
        "## Étape {#étape #étape-old}",
      ].join("\n"),
    });
    const graph = await createDocsGraph({
      root,
      base: "/manual",
      config: { build: { ci: true } },
    });

    expect(codes(graph.diagnostics)).toEqual([]);
    const home = graph.entryByRoute("/")!;
    expect(home.transformedBody).toContain(
      "[Relative](/manual/dsl/#change-one-state)",
    );
    expect(home.transformedBody).toContain(
      "[Route](/manual/dsl/?tab=1#change-one-state)",
    );
    expect(home.transformedBody).toContain(
      "[Canonical](/manual/dsl/#change-one-state)",
    );
    expect(home.transformedBody).toContain("[Encoded](/manual/dsl/#étape)");

    const dsl = graph.entryByRoute("/dsl")!;
    expect(dsl.headings.map(({ slug }) => slug)).toEqual([
      "dsl",
      "change-one-state",
      "étape",
    ]);
    expect(dsl.transformedBody).toContain("[below](#change-one-state)");
    // The renderer reads the IDs back from an MDX-escaped block…
    expect(dsl.transformedBody).toContain(
      "## Change one state \\{#change-one-state #extending-vs-replacing-state-maps\\}",
    );
    // …and readers' Markdown never sees them.
    const exported = renderAgentMarkdown(dsl, graph.config);
    expect(exported).toContain("## Change one state\n");
    expect(exported).not.toContain("{#");
    expect(renderAgentMarkdown(home, graph.config)).toContain(
      "/manual/dsl/#change-one-state",
    );
  });

  it("moves two sections of one page to different pages", async () => {
    const root = await createDocsFixture({
      "docs/index.md": [
        "# Home",
        "",
        "- [Maps](./dsl.md#extending-vs-replacing-state-maps)",
        "- [Units](/dsl#custom-units)",
        "- [Kept](./dsl.md#kept)",
      ].join("\n"),
      "docs/dsl.md":
        "# DSL\n\nLink to [maps](#extending-vs-replacing-state-maps).\n\n## Kept\n",
      "docs/states.md": "# States\n\n## Change one state {#change-one-state}\n",
      "docs/units.md": "# Units\n\n## Custom {#custom #custom-units-old}\n",
    });
    const graph = await createDocsGraph({
      root,
      config: {
        build: { ci: true },
        redirects: {
          "/dsl#extending-vs-replacing-state-maps": "/states#change-one-state",
          // A legacy ID on the destination leads to its canonical ID.
          "/dsl#custom-units": "/units#custom-units-old",
          "/old-guide": "/dsl",
        },
      },
    });

    expect(codes(graph.diagnostics)).toEqual([]);
    expect(graph.redirects).toEqual({ "/old-guide": "/dsl" });
    const home = graph.entryByRoute("/")!.transformedBody;
    expect(home).toContain("[Maps](/states/#change-one-state)");
    expect(home).toContain("[Units](/units/#custom)");
    expect(home).toContain("[Kept](/dsl/#kept)");
    const dsl = graph.entryByRoute("/dsl")!;
    expect(dsl.transformedBody).toContain("[maps](/states/#change-one-state)");
    expect(dsl.movedSections).toEqual([
      {
        fragment: "extending-vs-replacing-state-maps",
        href: "/states/#change-one-state",
        title: "Change one state",
      },
      { fragment: "custom-units", href: "/units/#custom", title: "Custom" },
    ]);
  });

  it("follows a chain of moves and can move a section to a whole page", async () => {
    const root = await createDocsFixture({
      "docs/index.md": "# Home\n\n[A](./a.md#first) [B](./a.md#second)",
      "docs/a.md": "# A",
      "docs/b.md": "# B",
      "docs/c.md": "# C\n\n## Final\n",
    });
    const graph = await createDocsGraph({
      root,
      config: {
        build: { ci: true },
        redirects: {
          "/a#first": "/b#middle",
          "/b#middle": "/c#final",
          "/a#second": "/c",
        },
      },
    });
    expect(codes(graph.diagnostics)).toEqual([]);
    expect(graph.entryByRoute("/")!.transformedBody).toContain(
      "[A](/c/#final) [B](/c/)",
    );
    expect(graph.entryByRoute("/b")!.movedSections).toEqual([
      { fragment: "middle", href: "/c/#final", title: "Final" },
    ]);
  });

  it("diagnoses invalid, repeated and colliding IDs on their page and line", async () => {
    const root = await createDocsFixture({
      "docs/index.md": [
        "# Home",
        "",
        "## Setup {#set up}",
        "",
        "## Install {#setup}",
        "",
        "## Again {#setup}",
        "",
        "## Usage {#use #install}",
        "",
        "## Install",
        "",
        "## Repeated",
        "",
        "## Repeated",
      ].join("\n"),
    });
    const graph = await createDocsGraph({ root });
    expect(
      graph.diagnostics.map(({ code, line, message }) => [code, line, message]),
    ).toEqual([
      [
        "DOCS_HEADING_ID_INVALID",
        3,
        'Heading ID block {#set up} must list IDs as #id, using letters, digits, "-" and "_".',
      ],
      [
        "DOCS_HEADING_ID_DUPLICATE",
        7,
        'Heading "Again" uses the ID #setup, which "Install" already uses.',
      ],
      [
        "DOCS_HEADING_ID_DUPLICATE",
        11,
        'Heading "Install" uses the ID #install, which "Usage" already uses.',
      ],
      [
        "DOCS_HEADING_DUPLICATE",
        15,
        'Repeated heading "Repeated" receives the generated ID "repeated-1".',
      ],
    ]);
    expect(graph.diagnostics[1]?.related?.[0]).toMatchObject({ line: 5 });
  });

  it("diagnoses section moves that cannot work", async () => {
    const root = await createDocsFixture({
      "docs/index.md": "# Home",
      "docs/a.md": "# A\n\n## Still here\n",
      "docs/b.md": "# B\n\n## Target\n",
    });
    const cases: Array<[Record<string, string>, RegExp]> = [
      [{ "/a#": "/b#target" }, /needs a fragment/],
      [{ "/gone#x": "/b#target" }, /needs a page at \/gone/],
      [{ "/a#still-here": "/b#target" }, /ambiguous/],
      [{ "/a#x": "/missing#target" }, /missing document \/missing/],
      [{ "/a#x": "/b#nope" }, /missing section \/b#nope/],
      [{ "/a#x": "/b#y", "/b#y": "/a#x" }, /cycle/],
    ];
    for (const [redirects, message] of cases) {
      const graph = await createDocsGraph({ root, config: { redirects } });
      const errors = graph.diagnostics.filter(
        (item) => item.code === "DOCS_REDIRECT_INVALID",
      );
      expect(errors.map((item) => item.message).join("\n")).toMatch(message);
      expect(errors.every((item) => item.severity === "error")).toBe(true);
    }
  });

  it("warns that IDs on the page title never reach the page", async () => {
    const root = await createDocsFixture({
      "docs/index.md": "# Home {#home #start}\n\n## Section\n",
    });
    const graph = await createDocsGraph({ root });
    expect(graph.diagnostics).toEqual([
      expect.objectContaining({
        code: "DOCS_HEADING_ID_UNUSED",
        severity: "warning",
        file: "docs/index.md",
        line: 1,
      }),
    ]);
  });

  it("keeps reporting fragments that lead nowhere", async () => {
    const root = await createDocsFixture({
      "docs/index.md":
        "# Home\n\n[Gone](./dsl.md#extending-vs-replacing-state-maps)",
      "docs/dsl.md": "# DSL\n\n## Change one state\n",
    });
    const graph = await createDocsGraph({
      root,
      config: { build: { ci: true } },
    });
    expect(graph.diagnostics).toEqual([
      expect.objectContaining({
        code: "DOCS_FRAGMENT_NOT_FOUND",
        severity: "error",
        file: "docs/index.md",
        message:
          "Heading fragment #extending-vs-replacing-state-maps does not exist on /dsl.",
      }),
    ]);
  });
});
