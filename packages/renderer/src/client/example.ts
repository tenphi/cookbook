import { followAppearance } from "./preview-appearance.js";
import { initializePreviewHeight } from "./preview-height.js";

/** The narrowest width dragging leaves a preview, in CSS pixels. */
const MIN_WIDTH = 240;

const DEMO =
  ":scope > [data-element=Body] > [data-element=Showcase] > [data-element=Demo]";

/**
 * Enhance each Example on the page once: width controls and the drag handle,
 * reset, and the reader's appearance. Without JavaScript the preview keeps
 * its full width, and these controls stay hidden. Every example keeps its own
 * state, so two on one page never affect each other.
 */
export function initializeExamples(): void {
  initializePreviewHeight();
  for (const root of document.querySelectorAll<HTMLElement>(
    "[data-element=Example]",
  )) {
    if (root.dataset.exampleReady !== undefined) continue;
    root.dataset.exampleReady = "";
    // Only the demo holds this example's controls: its outcome can hold other
    // examples, with controls of their own.
    const demo = root.querySelector<HTMLElement>(DEMO);
    const viewport = demo?.querySelector<HTMLElement>(
      "[data-example-viewport]",
    );
    const frame = viewport?.querySelector<HTMLIFrameElement>(":scope > iframe");
    if (!demo || !viewport || !frame) continue;
    if (frame.hasAttribute("data-appearance")) followAppearance(frame);
    const setWidth = widthControls(root, demo, viewport);
    const reset = demo.querySelector<HTMLButtonElement>("[data-example-reset]");
    if (!reset) continue;
    reset.hidden = false;
    reset.addEventListener("click", () => {
      setWidth?.(undefined);
      // Setting srcdoc, even to the same document, reloads the frame.
      frame.setAttribute("srcdoc", frame.getAttribute("srcdoc") ?? "");
    });
  }
}

function widthControls(
  root: HTMLElement,
  demo: HTMLElement,
  viewport: HTMLElement,
): ((width: number | undefined) => void) | undefined {
  const group = demo.querySelector<HTMLElement>("[data-example-widths]");
  if (!group) return undefined;
  const output = group.querySelector<HTMLOutputElement>("[data-example-width]");
  const presets = [
    ...group.querySelectorAll<HTMLButtonElement>("[data-example-preset]"),
  ];
  const handle = viewport.querySelector<HTMLElement>(
    ":scope > [data-example-handle]",
  );
  // A width wider than the stage shows at the stage's width (max-inline-size).
  const setWidth = (width: number | undefined) => {
    viewport.style.inlineSize = width === undefined ? "" : `${width}px`;
    for (const preset of presets)
      preset.setAttribute(
        "aria-pressed",
        String(
          preset.dataset.examplePreset ===
            (width === undefined ? "full" : String(width)),
        ),
      );
  };
  for (const preset of presets)
    preset.addEventListener("click", () => {
      const value = Number(preset.dataset.examplePreset);
      setWidth(Number.isFinite(value) ? value : undefined);
    });
  if (output)
    new ResizeObserver(() => {
      output.value = `${Math.round(viewport.getBoundingClientRect().width)} px`;
    }).observe(viewport);
  group.hidden = false;
  if (handle) {
    handle.hidden = false;
    let start: { x: number; width: number } | undefined;
    handle.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      handle.setPointerCapture(event.pointerId);
      start = {
        x: event.clientX,
        width: viewport.getBoundingClientRect().width,
      };
      root.dataset.resizing = "";
    });
    handle.addEventListener("pointermove", (event) => {
      if (!start) return;
      const rtl = getComputedStyle(root).direction === "rtl";
      const moved = (event.clientX - start.x) * (rtl ? -1 : 1);
      setWidth(Math.max(MIN_WIDTH, Math.round(start.width + moved)));
    });
    const stop = () => {
      start = undefined;
      delete root.dataset.resizing;
    };
    handle.addEventListener("pointerup", stop);
    handle.addEventListener("pointercancel", stop);
  }
  return setWidth;
}
