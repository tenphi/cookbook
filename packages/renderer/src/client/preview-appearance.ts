/**
 * The message that tells a scripted preview frame the reader's appearance:
 * `{ type, theme: "light" | "dark", contrast: "normal" | "more" }`. The
 * frame's listener (preview-document.ts) accepts it only from its own page.
 */
export const PREVIEW_APPEARANCE_MESSAGE = "cookbook:preview-appearance";

export type PreviewAppearance = {
  theme: "light" | "dark";
  contrast: "normal" | "more";
};

/**
 * The start of a frame document that follows the reader's appearance: its root
 * carries `data-theme` and `data-contrast`, and its color scheme matches.
 * preview-document.ts starts a document with the light, normal one.
 */
export const previewAppearanceHead = ({ theme, contrast }: PreviewAppearance) =>
  `<!doctype html><html data-theme="${theme}" data-contrast="${contrast}"><meta charset="utf-8"><meta name="color-scheme" content="${theme}">`;

// Matches any previewAppearanceHead(); preview-appearance.test.ts keeps the two
// in step.
export const PREVIEW_APPEARANCE_HEAD =
  /^<!doctype html><html data-theme="[a-z]+" data-contrast="[a-z]+"><meta charset="utf-8"><meta name="color-scheme" content="[a-z]+">/;

/** The appearance the page shows: the reader's choice, else the system's. */
export function resolvedAppearance(): PreviewAppearance {
  const { theme, contrast } = document.documentElement.dataset;
  return {
    theme:
      theme === "light" || theme === "dark"
        ? theme
        : matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light",
    contrast:
      contrast === "normal" || contrast === "more"
        ? contrast
        : matchMedia("(prefers-contrast: more)").matches
          ? "more"
          : "normal",
  };
}

/**
 * Give one frame the page's appearance. A scripted frame gets a message sent to
 * that frame alone; a frame without scripts keeps its sandbox, and its
 * document is rewritten instead, which reloads it only when the value changes.
 */
export function sendAppearance(
  frame: HTMLIFrameElement,
  appearance = resolvedAppearance(),
): void {
  if (frame.sandbox.contains("allow-scripts")) {
    // The sandboxed frame's origin is opaque, so no narrower target exists.
    frame.contentWindow?.postMessage(
      { type: PREVIEW_APPEARANCE_MESSAGE, ...appearance },
      "*",
    );
    return;
  }
  const document = frame.getAttribute("srcdoc") ?? "";
  if (!PREVIEW_APPEARANCE_HEAD.test(document)) return;
  const next = document.replace(
    PREVIEW_APPEARANCE_HEAD,
    previewAppearanceHead(appearance),
  );
  if (next !== document) frame.setAttribute("srcdoc", next);
}

let watching = false;

/**
 * Keep a frame marked `data-appearance` in step with the page's appearance:
 * the reader's choice in the appearance menu and system changes alike.
 */
export function followAppearance(frame: HTMLIFrameElement): void {
  sendAppearance(frame);
  // A scripted frame that loads later, or reloads, is told again.
  frame.addEventListener("load", () => sendAppearance(frame));
  if (watching) return;
  watching = true;
  const update = () => {
    const appearance = resolvedAppearance();
    for (const frame of document.querySelectorAll<HTMLIFrameElement>(
      "iframe[data-appearance]",
    ))
      sendAppearance(frame, appearance);
  };
  new MutationObserver(update).observe(document.documentElement, {
    attributeFilter: ["data-theme", "data-contrast"],
  });
  for (const query of [
    "(prefers-color-scheme: dark)",
    "(prefers-contrast: more)",
  ])
    matchMedia(query).addEventListener("change", update);
}
