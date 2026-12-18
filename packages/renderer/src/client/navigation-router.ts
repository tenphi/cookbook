import type {
  TransitionBeforePreparationEvent,
  TransitionBeforeSwapEvent,
} from "astro:transitions/client";
export { navigate } from "astro:transitions/client";

// Defined before a swap, UniAria's tabs and toolbars start as the new page goes
// in, before a frame can show every no-JavaScript panel and then jump. Pages
// without them never load the runtime; the mobile section popover loads it
// itself.
document.addEventListener("astro:before-preparation", (event) => {
  const preparation = event as TransitionBeforePreparationEvent;
  const load = preparation.loader;
  preparation.loader = async () => {
    await load();
    // A failed load must not stop the swap: Back and Forward have no fallback,
    // and the page's own scripts import the runtime again.
    if (
      preparation.newDocument.querySelector("cookbook-tabs, cookbook-toolbar")
    )
      await import("./elements.js").catch(() => {});
  };
});

// Load swap behavior with the router, before the first client navigation.
document.addEventListener("astro:before-swap", (event) => {
  const transition = event as TransitionBeforeSwapEvent;
  // Instant swaps avoid the browser's default full-page crossfade.
  transition.viewTransition.skipTransition();
  void transition.viewTransition.ready.catch(() => {
    // Skipping rejects `ready` with an AbortError that nothing else observes.
  });
  for (const name of ["data-theme", "data-contrast"]) {
    const value = document.documentElement.getAttribute(name);
    if (value === null)
      transition.newDocument.documentElement.removeAttribute(name);
    else transition.newDocument.documentElement.setAttribute(name, value);
  }
  const sidebar = document.querySelector<HTMLElement>("#cookbook__sidebar");
  const key =
    sidebar?.querySelector<HTMLElement>("cookbook-sidebar")?.dataset.storageKey;
  const scroll = sidebar?.scrollTop ?? 0;
  const swap = transition.swap;
  transition.swap = () => {
    swap();
    const next = document.querySelector<HTMLElement>("#cookbook__sidebar");
    if (
      next &&
      key &&
      next.querySelector<HTMLElement>("cookbook-sidebar")?.dataset
        .storageKey === key &&
      matchMedia("(min-width: 50rem)").matches
    )
      next.scrollTop = scroll;
  };
});

document.addEventListener("astro:after-swap", () => {
  // Keep fragment navigation intact, but reset article scroll on page changes,
  // including Back/Forward. Sidebar scroll is independent of the document.
  if (!location.hash) {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.getElementById("main-content")?.focus({ preventScroll: true });
  }
});
