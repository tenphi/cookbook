import { message } from "./messages.js";

const resetTimers = new WeakMap<HTMLElement, number>();

function labelButton(
  button: HTMLButtonElement,
  key: "copyCode" | "codeCopied" | "codeCopyError",
) {
  button.setAttribute("aria-label", message(key));
  button.title = message(key);
}

/**
 * Copy one code element's text and report it on the button and on `host`'s
 * `data-copy-state` (`copied` for two seconds, or `error`). Code blocks and
 * code tabs share it.
 */
export async function copyCode(
  button: HTMLButtonElement,
  code: HTMLElement,
  host: HTMLElement,
): Promise<void> {
  try {
    await writeClipboard(code);
  } catch {
    host.dataset.copyState = "error";
    labelButton(button, "codeCopyError");
    return;
  }
  host.dataset.copyState = "copied";
  labelButton(button, "codeCopied");
  window.clearTimeout(resetTimers.get(host));
  resetTimers.set(
    host,
    window.setTimeout(() => {
      delete host.dataset.copyState;
      labelButton(button, "copyCode");
      resetTimers.delete(host);
    }, 2_000),
  );
}

class CookbookCodeBlock extends HTMLElement {
  connectedCallback() {
    const button = this.querySelector<HTMLButtonElement>("[data-copy-code]");
    if (button) labelButton(button, "copyCode");
    this.addEventListener("click", this.#copy);
  }

  disconnectedCallback() {
    this.removeEventListener("click", this.#copy);
    window.clearTimeout(resetTimers.get(this));
  }

  #copy = async (event: MouseEvent) => {
    const target = event.target;
    const button =
      target instanceof Element
        ? target.closest<HTMLButtonElement>("[data-copy-code]")
        : undefined;
    const code = this.querySelector<HTMLElement>("pre code");
    if (!button || !this.contains(button) || !code) return;
    await copyCode(button, code, this);
  };
}

async function writeClipboard(code: HTMLElement): Promise<void> {
  const value = code.textContent ?? "";
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }

  const selection = window.getSelection();
  const previousRanges = selection
    ? Array.from({ length: selection.rangeCount }, (_, index) =>
        selection.getRangeAt(index),
      )
    : [];
  const range = document.createRange();
  range.selectNodeContents(code);
  selection?.removeAllRanges();
  selection?.addRange(range);
  const copied = document.execCommand("copy");
  selection?.removeAllRanges();
  for (const previousRange of previousRanges)
    selection?.addRange(previousRange);
  if (!copied) throw new Error("Clipboard unavailable");
}

if (!customElements.get("cookbook-code-block")) {
  customElements.define("cookbook-code-block", CookbookCodeBlock);
}
