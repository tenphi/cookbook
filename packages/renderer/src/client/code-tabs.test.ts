// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initializeCodeTabs } from "./code-tabs.js";

const writeText = vi.fn<(value: string) => Promise<void>>();
beforeEach(() => {
  writeText.mockReset().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
});
afterEach(() => document.body.replaceChildren());

const panel = (label: string, html: string) =>
  `<section data-element="CodePanel" data-tab-panel data-label="${label}"><p data-tab-heading>${label}</p>${html}</section>`;
const code = (text: string) =>
  `<cookbook-code-block><pre><code>${text}</code></pre></cookbook-code-block>`;

function mount() {
  document.body.innerHTML = `
<div data-element="CodeTabs" data-cookbook-tabs aria-label="Source">
  <div data-tabs-list></div>
  <button type="button" data-element="CopyButton" data-code-tabs-copy aria-label="Copy code" hidden></button>
  ${panel("Base", code("base();"))}
  ${panel("Edit", code("edit();") + `<details><summary>Field.tsx</summary>${code("whole();")}</details>`)}
</div>`;
  const root = document.querySelector<HTMLElement>("[data-element=CodeTabs]")!;
  return {
    root,
    copy: root.querySelector<HTMLButtonElement>("[data-code-tabs-copy]")!,
    tab: (name: string) =>
      [...root.querySelectorAll<HTMLButtonElement>("[role=tab]")].find(
        (tab) => tab.textContent === name,
      )!,
  };
}

describe("code tabs", () => {
  it("runs the tabs and shows the copy control", () => {
    const { root, copy } = mount();
    initializeCodeTabs();
    expect(copy.hidden).toBe(false);
    expect(
      [...root.querySelectorAll("[role=tab]")].map((tab) => tab.textContent),
    ).toEqual(["Base", "Edit"]);
    expect(
      root.querySelectorAll("[data-tab-panel]:not([hidden])"),
    ).toHaveLength(1);
  });

  it("copies the open tab's code, or its whole file while that is open", async () => {
    const { root, copy, tab } = mount();
    initializeCodeTabs();
    copy.click();
    await vi.waitFor(() => expect(root.dataset.copyState).toBe("copied"));
    expect(writeText).toHaveBeenLastCalledWith("base();");
    expect(copy.getAttribute("aria-label")).toBe("Code copied");
    tab("Edit").click();
    copy.click();
    await vi.waitFor(() =>
      expect(writeText).toHaveBeenLastCalledWith("edit();"),
    );
    root.querySelector("details")!.open = true;
    copy.click();
    await vi.waitFor(() =>
      expect(writeText).toHaveBeenLastCalledWith("whole();"),
    );
  });

  it("reports a failed copy", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    const { root, copy } = mount();
    initializeCodeTabs();
    copy.click();
    await vi.waitFor(() => expect(root.dataset.copyState).toBe("error"));
    expect(copy.getAttribute("aria-label")).toBe("Could not copy code");
  });

  it("adds one listener however often the page initializes", async () => {
    const { copy } = mount();
    initializeCodeTabs();
    initializeCodeTabs();
    copy.click();
    await vi.waitFor(() => expect(writeText).toHaveBeenCalledOnce());
  });
});
