// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

const names = ["popover", "dialog", "tabs", "toolbar"];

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

it("runs a server-rendered toolbar inside its host", async () => {
  await import("./elements.js");
  document.body.innerHTML = `
    <cookbook-toolbar>
      <strong id="title">Card</strong>
      <div data-uni="toolbar" aria-labelledby="title">
        <div role="group" aria-label="Width">
          <button type="button">390 px</button>
          <button type="button">Full</button>
        </div>
        <button type="button">Reset</button>
        <a href="/play">Playground</a>
      </div>
    </cookbook-toolbar>`;
  await Promise.resolve();
  const toolbar = document.querySelector<HTMLElement>("[data-uni=toolbar]")!;
  expect(toolbar.getAttribute("role")).toBe("toolbar");
  expect(toolbar.getAttribute("aria-labelledby")).toBe("title");
  expect(toolbar.getAttribute("aria-orientation")).toBe("horizontal");
  const [narrow, full] = toolbar.querySelectorAll<HTMLElement>("button");
  const link = toolbar.querySelector<HTMLElement>("a")!;
  const press = (key: string) =>
    document.activeElement!.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
    );
  // The arrows go through the width group as through the rest.
  narrow!.focus();
  press("ArrowRight");
  expect(document.activeElement).toBe(full);
  press("End");
  expect(document.activeElement).toBe(link);
  press("ArrowRight");
  expect(document.activeElement).toBe(narrow);
  press("ArrowLeft");
  expect(document.activeElement).toBe(link);
  press("Home");
  expect(document.activeElement).toBe(narrow);
});

it("leaves a toolbar host without a toolbar alone", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  await import("./elements.js");
  document.body.innerHTML = `<cookbook-toolbar><strong>Card</strong></cookbook-toolbar>`;
  await Promise.resolve();
  expect(document.querySelector("[role=toolbar]")).toBeNull();
  expect(warn.mock.calls).toEqual([]);
  warn.mockRestore();
});
