import { describe, expect, it } from "vitest";
import { keyTabPanels } from "./tab-panels.js";

const panel = (label: string, body: string) =>
  `<section data-element="Panel" data-tab-label="${label}"><h3>${label}</h3><div>${body}</div></section>`;

describe("keyTabPanels", () => {
  it("keys each panel in order and lists its tab", () => {
    const { html, tabs } = keyTabPanels(
      panel("npm", "npm i") + "\n" + panel("pnpm", "pnpm add"),
    );
    expect(tabs).toEqual([
      { key: "0", label: "npm" },
      { key: "1", label: "pnpm" },
    ]);
    expect(html).toBe(
      '<section data-key="0" data-element="Panel" data-tab-label="npm"><h3>npm</h3><div>npm i</div></section>\n' +
        '<section data-key="1" data-element="Panel" data-tab-label="pnpm"><h3>pnpm</h3><div>pnpm add</div></section>',
    );
  });

  it("leaves nested tabs and other content alone", () => {
    const inner = panel("Inner", "x").replace(
      'data-tab-label="Inner"',
      'data-tab-label="Inner" data-key="0"',
    );
    const source = `<p>Intro</p>${panel("Outer", inner)}`;
    const { html, tabs } = keyTabPanels(source);
    expect(tabs).toEqual([{ key: "0", label: "Outer" }]);
    expect(html).toBe(
      `<p>Intro</p>${panel("Outer", inner).replace("<section", '<section data-key="0"')}`,
    );
  });

  it("keeps the content byte for byte", () => {
    // Parsing drops the first newline of a <pre> or <textarea>.
    const body =
      "<pre>\n\nfoo</pre><textarea>\n\nbar</textarea><p>a&amp;b<br/></p>";
    const { html } = keyTabPanels(panel("A", body));
    expect(html).toBe(
      panel("A", body).replace("<section", '<section data-key="0"'),
    );
  });

  it("keeps a label's text as written", () => {
    const { tabs } = keyTabPanels(panel("A &amp; B", "x"));
    expect(tabs).toEqual([{ key: "0", label: "A & B" }]);
  });
});
