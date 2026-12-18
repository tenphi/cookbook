// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "./elements.js";
import "./code-tabs.js";

const writeText = vi.fn<(value: string) => Promise<void>>();
beforeEach(() => {
  writeText.mockReset().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
});
afterEach(() => document.body.replaceChildren());

const tab = (key: string, label: string) =>
  `<button type="button" data-element="Tab" data-key="${key}">${label}</button>`;
const panel = (key: string, label: string, html: string) =>
  `<section data-element="Panel" data-key="${key}"><p data-element="Caption">${label}</p>${html}</section>`;
const code = (text: string) =>
  `<cookbook-code-block><pre><code>${text}</code></pre></cookbook-code-block>`;

async function mount() {
  document.body.innerHTML = `
<cookbook-tabs data-element="CodeTabs">
  <div data-element="List" aria-label="Source">${tab("0", "Base")}${tab("1", "Edit")}</div>
  <button type="button" data-element="CopyButton" aria-label="Copy code"></button>
  ${panel("0", "Base", code("base();"))}
  ${panel("1", "Edit", code("edit();") + `<details><summary>Field.tsx</summary>${code("whole();")}</details>`)}
</cookbook-tabs>`;
  await Promise.resolve();
  const root = document.querySelector<HTMLElement>("cookbook-tabs")!;
  return {
    root,
    copy: root.querySelector<HTMLButtonElement>("[data-element=CopyButton]")!,
    tab: (name: string) =>
      [...root.querySelectorAll<HTMLButtonElement>("[role=tab]")].find(
        (tab) => tab.textContent === name,
      )!,
  };
}

describe("code tabs", () => {
  it("copies the open tab's code, or its whole file while that is open", async () => {
    const { root, copy, tab } = await mount();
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

  it("clears the copied state when another tab shows", async () => {
    const { root, copy, tab } = await mount();
    copy.click();
    await vi.waitFor(() => expect(root.dataset.copyState).toBe("copied"));
    tab("Edit").click();
    expect(root.dataset.copyState).toBeUndefined();
    expect(copy.getAttribute("aria-label")).toBe("Copy code");
  });

  it("reports a failed copy", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    const { root, copy } = await mount();
    copy.click();
    await vi.waitFor(() => expect(root.dataset.copyState).toBe("error"));
    expect(copy.getAttribute("aria-label")).toBe("Could not copy code");
  });
});
