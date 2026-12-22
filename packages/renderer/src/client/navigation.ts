import "./popovers.js";

const wide = matchMedia("(min-width: 50rem)");

/**
 * Close a popover when one of its links is followed. `hidePopover()` works
 * before and after UniAria takes the popover over.
 */
function closeOnLink(popover: HTMLElement, signal: AbortSignal) {
  popover.addEventListener(
    "click",
    (event) => {
      if (
        !event.defaultPrevented &&
        event.target instanceof Element &&
        event.target.closest("a[href]") &&
        popover.matches(":popover-open")
      )
        popover.hidePopover();
    },
    { signal },
  );
}

/** The sidebar: plain content on wide pages, a modal drawer on narrow ones. */
class CookbookSidebarPane extends HTMLElement {
  #listeners?: AbortController;

  connectedCallback() {
    this.#listeners = new AbortController();
    const { signal } = this.#listeners;
    const host = this.closest("cookbook-popover");
    const sync = () => {
      // Set before UniAria loads, it applies as the element is defined.
      if (host) host.isInline = wide.matches;
      // Plain content is no popover. UniAria drops only the "manual" it wrote
      // itself: https://github.com/tenphi/uniaria/issues/455
      if (this.popover !== "manual")
        this.popover = wide.matches ? null : "auto";
    };
    sync();
    wide.addEventListener("change", sync, { signal });
    closeOnLink(this, signal);
  }

  disconnectedCallback() {
    this.#listeners?.abort();
  }
}

/** The header links, which move into the More popover on narrow pages. */
class CookbookHeaderLinks extends HTMLElement {
  #listeners?: AbortController;

  connectedCallback() {
    this.#listeners = new AbortController();
    const { signal } = this.#listeners;
    const panel = this.querySelector<HTMLElement>("[popover]");
    if (!panel) return;
    closeOnLink(panel, signal);
    wide.addEventListener(
      "change",
      () => {
        if (panel.matches(":popover-open")) panel.hidePopover();
      },
      { signal },
    );
  }

  disconnectedCallback() {
    this.#listeners?.abort();
  }
}

if (!customElements.get("cookbook-sidebar-pane"))
  customElements.define("cookbook-sidebar-pane", CookbookSidebarPane);
if (!customElements.get("cookbook-header-links"))
  customElements.define("cookbook-header-links", CookbookHeaderLinks);
