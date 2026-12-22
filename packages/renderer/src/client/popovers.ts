/**
 * Load UniAria when a reader reaches for a popover button. The header popovers
 * and the mobile drawer are native popovers in the HTML, so they open before
 * it arrives, without JavaScript, and when the download fails. Once defined,
 * `cookbook-popover` takes them over, an open one included.
 */
// A screen reader can press a button without hovering or focusing it first.
for (const name of ["pointerover", "focusin", "click"]) {
  document.addEventListener(name, ({ target }) => {
    if (target instanceof Element && target.closest("[popovertarget]"))
      void import("./elements.js").catch(() => {
        // The native popover keeps working, and the next press tries again.
      });
  });
}
