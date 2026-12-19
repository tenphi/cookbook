import { describe, expect, it } from "vitest";
import { splitExample } from "./example-sources.js";

// A rendered code block, with or without its own copy control.
const block = (attributes: string, code: string, copy = true) =>
  `<cookbook-code-block data-element="MarkdownCodeBlock"><pre ${attributes}><code>${code}</code></pre>${copy ? '<button data-copy-code="">Copy</button>' : ""}</cookbook-code-block>`;

describe("Example children", () => {
  it("labels each code block by its title, else its language", () => {
    const { outcome, sources } = splitExample(
      `<p>Hover turns blue.</p>\n${block('data-language="tsx" data-title="Base component"', "a")}\n` +
        `${block('data-language="css"', "b")}\n${block("", "c")}\n<p>A sold-out field stays red.</p>`,
    );
    expect(outcome).toBe(
      "<p>Hover turns blue.</p><p>A sold-out field stays red.</p>",
    );
    expect(sources.map(({ label }) => label)).toEqual([
      "Base component",
      "css",
      "Code",
    ]);
    // The tabs' own control copies the open source.
    expect(sources[0]!.html).toBe(
      block('data-language="tsx" data-title="Base component"', "a", false),
    );
  });

  it("keeps a whole-file disclosure with the excerpt before it", () => {
    const full = (copy: boolean) =>
      `<details><summary>docs/Field.tsx</summary>${block('data-language="tsx" data-title="docs/Field.tsx" data-full-source="docs/Field.tsx"', "all", copy)}</details>`;
    const { outcome, sources } = splitExample(
      `${block('data-language="tsx" data-title="Hover"', "part")}${full(true)}`,
    );
    expect(outcome).toBe("");
    expect(sources).toEqual([
      {
        label: "Hover",
        html:
          block('data-language="tsx" data-title="Hover"', "part", false) +
          full(false),
      },
    ]);
  });

  it("leaves other disclosures and nested code in the outcome", () => {
    const html =
      "<details><summary>Why</summary><p>Because.</p></details>" +
      `<blockquote>${block('data-language="js"', "x")}</blockquote>`;
    expect(splitExample(html)).toEqual({ outcome: html, sources: [] });
  });

  it("leaves an author's disclosure that holds a code block in the outcome", () => {
    const html = `<details><summary>Why it works</summary><p>Because.</p>${block('data-language="css"', "a {}")}</details>`;
    expect(splitExample(html)).toEqual({ outcome: html, sources: [] });
  });

  it("accepts no children", () => {
    expect(splitExample("")).toEqual({ outcome: "", sources: [] });
  });

  it("keeps the newline that starts a pre or textarea", () => {
    const html =
      "<pre>\n\nfoo</pre><textarea>\n\nbar</textarea><listing>\n\nbaz</listing>" +
      "<template><pre>\n\nqux</pre></template>";
    expect(splitExample(html).outcome).toBe(html);
  });
});
