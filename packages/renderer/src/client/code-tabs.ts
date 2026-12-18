import { copyCode } from "./code-copy.js";
import { initializeTabs } from "./tabs.js";

/**
 * Run each code tabs group's tabs and its one copy control, which copies the
 * open tab's code: the whole file when its disclosure is open, else the
 * excerpt. Without JavaScript every panel shows, named, and the control stays
 * hidden.
 */
export function initializeCodeTabs(): void {
  initializeTabs();
  for (const root of document.querySelectorAll<HTMLElement>(
    "[data-element=CodeTabs]",
  )) {
    const button = root.querySelector<HTMLButtonElement>(
      ":scope > [data-code-tabs-copy]",
    );
    if (!button?.hidden) continue;
    button.hidden = false;
    button.addEventListener("click", () => {
      const panel = root.querySelector<HTMLElement>(
        ":scope > [data-tab-panel]:not([hidden])",
      );
      const code =
        panel?.querySelector<HTMLElement>("details[open] pre code") ??
        panel?.querySelector<HTMLElement>("pre code");
      if (code) void copyCode(button, code, root);
    });
  }
}
