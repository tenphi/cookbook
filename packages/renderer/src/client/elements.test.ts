// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

const names = ["popover", "dialog", "tabs"];

it("registers each behavior once, with the cookbook prefix", async () => {
  await import("./elements.js");
  const defined = names.map((name) => customElements.get(`cookbook-${name}`));
  for (const element of defined) expect(element).toBeDefined();
  for (const name of names)
    for (const prefix of ["cb", "uni"])
      expect(customElements.get(`${prefix}-${name}`)).toBeUndefined();

  // A second copy of the module skips names that are already defined.
  vi.resetModules();
  await import("./elements.js");
  expect(names.map((name) => customElements.get(`cookbook-${name}`))).toEqual(
    defined,
  );
});

it("imports without customElements, as during server rendering", async () => {
  vi.stubGlobal("customElements", undefined);
  await expect(import("./elements.js")).resolves.toBeDefined();
});

it("runs a server-rendered tab group", async () => {
  await import("./elements.js");
  document.body.innerHTML = `
    <cookbook-tabs>
      <div data-element="List" aria-label="Install">
        <button type="button" data-element="Tab" data-key="0">npm</button>
        <button type="button" data-element="Tab" data-key="1">pnpm</button>
      </div>
      <section data-element="Panel" data-key="0">npm i</section>
      <section data-element="Panel" data-key="1">pnpm add</section>
    </cookbook-tabs>`;
  await Promise.resolve();
  const [npm, pnpm] = document.querySelectorAll<HTMLElement>("[role=tab]");
  const [first, second] =
    document.querySelectorAll<HTMLElement>("[role=tabpanel]");
  expect(npm!.getAttribute("aria-selected")).toBe("true");
  expect(second!.hidden).toBe(true);
  expect(first!.getAttribute("aria-labelledby")).toBe(npm!.id);
  pnpm!.click();
  await Promise.resolve();
  expect(first!.hidden).toBe(true);
  expect(second!.hidden).toBe(false);
});
