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
      '<section data-element="Panel" data-tab-label="npm" data-key="0"><h3>npm</h3><div>npm i</div></section>\n' +
        '<section data-element="Panel" data-tab-label="pnpm" data-key="1"><h3>pnpm</h3><div>pnpm add</div></section>',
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
      `<p>Intro</p>${panel("Outer", inner).replace('data-tab-label="Outer"', 'data-tab-label="Outer" data-key="0"')}`,
    );
  });

  it("keeps a label's text as written", () => {
    const { tabs } = keyTabPanels(panel("A &amp; B", "x"));
    expect(tabs).toEqual([{ key: "0", label: "A & B" }]);
  });
});
