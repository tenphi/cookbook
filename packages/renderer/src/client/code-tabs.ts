import { copyCode, resetCopyState } from "./code-copy.js";

/**
 * Code tabs have one copy control, which copies the open tab's code: the whole
 * file when its disclosure is open, else the excerpt. Showing another tab
 * clears what it reported. UniAria runs the tabs (`client/elements.ts`).
 */
const COPY = "cookbook-tabs > [data-element=CopyButton]";

document.addEventListener("click", (event) => {
  const button =
    event.target instanceof Element
      ? event.target.closest<HTMLButtonElement>(COPY)
      : null;
  const root = button?.parentElement;
  if (!button || !root) return;
  const panel = root.querySelector<HTMLElement>(
    ":scope > [data-element=Panel]:not([hidden])",
  );
  const code =
    panel?.querySelector<HTMLElement>("details[open] pre code") ??
    panel?.querySelector<HTMLElement>("pre code");
  if (code) void copyCode(button, code, root);
});

document.addEventListener("valuechange", (event) => {
  const root = event.target;
  if (!(root instanceof HTMLElement) || root.localName !== "cookbook-tabs")
    return;
  const button = root.querySelector<HTMLButtonElement>(
    ":scope > [data-element=CopyButton]",
  );
  if (button) resetCopyState(button, root);
});
