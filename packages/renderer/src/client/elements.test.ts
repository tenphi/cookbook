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

// UniAria warns in development about markup it doesn't expect: a foreign part
// name or an attribute it writes itself.
const quiet = () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  return () => {
    // happy-dom has no anchor positioning, which isn't about the markup.
    expect(
      warn.mock.calls.filter(([text]) => !/anchor positioning/.test(text)),
    ).toEqual([]);
    warn.mockRestore();
  };
};

it("runs a server-rendered tab group", async () => {
  const expectQuiet = quiet();
  await import("./elements.js");
  document.body.innerHTML = `
    <cookbook-tabs>
      <div data-element="List" aria-label="Install">
        <button data-element="Tab" data-key="0">npm</button>
        <button data-element="Tab" data-key="1">pnpm</button>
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
  expectQuiet();
});

it("runs an Example's toolbar inside its caption", async () => {
  const expectQuiet = quiet();
  await import("./elements.js");
  // The anatomy Example.astro renders.
  document.body.innerHTML = `
    <cookbook-toolbar data-element="Caption">
      <strong data-element="Name">Card</strong>
      <div data-element="Toolbar" data-uni="toolbar" aria-label="Card">
        <div data-element="Widths" role="group" aria-label="Width">
          <output data-element="Width" aria-live="off"></output>
          <button type="button" data-element="Control">390 px</button>
          <button type="button" data-element="Control">Full</button>
        </div>
        <button type="button" data-element="Control">Reset</button>
        <a data-element="Control" href="/play">Playground</a>
      </div>
    </cookbook-toolbar>`;
  await Promise.resolve();
  const toolbar = document.querySelector<HTMLElement>("[data-uni=toolbar]")!;
  expect(toolbar.getAttribute("role")).toBe("toolbar");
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
  expectQuiet();
});

it("leaves a toolbar host without a toolbar alone", async () => {
  const expectQuiet = quiet();
  await import("./elements.js");
  document.body.innerHTML = `<cookbook-toolbar data-element="Caption"><strong data-element="Name">Card</strong></cookbook-toolbar>`;
  await Promise.resolve();
  expect(document.querySelector("[role=toolbar]")).toBeNull();
  expectQuiet();
});

it("takes over a server-rendered select popover", async () => {
  const expectQuiet = quiet();
  // The anatomy SelectPopover.astro and PopoverHost.astro render.
  document.body.innerHTML = `
    <cookbook-popover data-element="PopoverHost" non-modal="" focus-on-open="false">
      <div data-element="VersionSwitcher">
        <button type="button" data-uni-part="popover-trigger" popovertarget="versions">Version</button>
        <div id="versions" data-element="Panel" data-uni="popover" popover="auto" aria-label="Version">
          <a href="/v1/">1.0</a>
        </div>
      </div>
    </cookbook-popover>`;
  await import("./elements.js");
  await Promise.resolve();
  const trigger = document.querySelector("button")!;
  const panel = document.querySelector<HTMLElement>("#versions")!;
  expect(panel.getAttribute("role")).toBe("dialog");
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  trigger.click();
  await Promise.resolve();
  expect(panel.hasAttribute("data-open")).toBe(true);
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  trigger.click();
  await Promise.resolve();
  expect(panel.hasAttribute("data-open")).toBe(false);
  expectQuiet();
});

it("leaves the sidebar plain content while inline", async () => {
  const expectQuiet = quiet();
  await import("./elements.js");
  // The anatomy PageFrame.astro renders, inline from the start as on a wide
  // page, where the sidebar pane sets it before UniAria loads.
  document.body.innerHTML = `
    <button type="button" popovertarget="sidebar">Menu</button>
    <cookbook-popover data-element="PopoverHost" labelled-by="navigation" inline>
      <div id="sidebar" data-element="Sidebar" data-uni="popover" popover="auto" role="none">
        <nav id="navigation" data-element="Content" aria-label="Main navigation"></nav>
      </div>
    </cookbook-popover>`;
  const host = document.querySelector("cookbook-popover")!;
  const sidebar = document.querySelector<HTMLElement>("#sidebar")!;
  await Promise.resolve();
  expect(sidebar.hasAttribute("data-inline")).toBe(true);
  expect(sidebar.getAttribute("role")).toBe("none");
  for (const name of ["popover", "hidden", "aria-labelledby"])
    expect(sidebar.hasAttribute(name)).toBe(false);
  host.isInline = false;
  await Promise.resolve();
  expect(sidebar.getAttribute("role")).toBe("dialog");
  expect(sidebar.getAttribute("aria-labelledby")).toBe("navigation");
  expectQuiet();
});
