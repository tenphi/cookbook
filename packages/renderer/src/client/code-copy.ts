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
    window.setTimeout(() => resetCopyState(button, host), 2_000),
  );
}

/** Return the button and `host` to their state before a copy. */
export function resetCopyState(
  button: HTMLButtonElement,
  host: HTMLElement,
): void {
  window.clearTimeout(resetTimers.get(host));
  resetTimers.delete(host);
  delete host.dataset.copyState;
  labelButton(button, "copyCode");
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

/**
 * The code a reader would paste. A block with line marks leaves out the lines
 * marked `del`: it shows a change, and the code after it is what runs.
 */
function codeText(code: HTMLElement): string {
  if (!code.closest("pre")?.hasAttribute("data-line-marks"))
    return code.textContent ?? "";
  return Array.from(
    code.querySelectorAll(":scope > [data-element=Line]:not([data-deleted])"),
    (line) => line.textContent ?? "",
  ).join("\n");
}

async function writeClipboard(code: HTMLElement): Promise<void> {
  const value = codeText(code);
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }

  // Without the Clipboard API, copy from an off-screen field holding the text.
  const selection = window.getSelection();
  const previousRanges = selection
    ? Array.from({ length: selection.rangeCount }, (_, index) =>
        selection.getRangeAt(index),
      )
    : [];
  const focused = document.activeElement;
  const field = document.createElement("textarea");
  field.value = value;
  field.readOnly = true;
  field.style.position = "fixed";
  field.style.insetInlineStart = "-100vw";
  document.body.append(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
  selection?.removeAllRanges();
  for (const previousRange of previousRanges)
    selection?.addRange(previousRange);
  if (!copied) throw new Error("Clipboard unavailable");
}

if (!customElements.get("cookbook-code-block")) {
  customElements.define("cookbook-code-block", CookbookCodeBlock);
}
