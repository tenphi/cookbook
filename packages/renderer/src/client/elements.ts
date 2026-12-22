/**
 * Register UniAria's behaviors as `cookbook-*` light-DOM elements, using the
 * same prefix as every other Cookbook-owned custom element.
 */
import { dialog } from "@uniaria/core/dialog";
import { configure, modalityTracker } from "@uniaria/core/dom";
import { popover } from "@uniaria/core/popover";
import { tabs } from "@uniaria/core/tabs";
import { toolbar } from "@uniaria/core/toolbar";
import type { UniElement } from "@uniaria/elements";
import { defineElement } from "@uniaria/elements";

// Panels keep the placement Cookbook's styles give them; UniAria only links
// each one to its anchor and reads the side back.
configure({ positioning: "css" });
// The press that loads this module (`popovers.ts`) comes before UniAria can see
// it, and focus UniAria can't explain counts as the keyboard's, with its ring.
// The browser knows it came from a pointer.
if (globalThis.document?.querySelector(":focus:not(:focus-visible)"))
  modalityTracker(window).set("pointer");
// Each returns undefined without `customElements` and skips a defined name.
// An element that page content can hold also goes in the client router's list
// (`navigation-router.ts`), which loads this module before such a page swaps in.
defineElement(popover, { prefix: "cookbook" });
defineElement(dialog, { prefix: "cookbook" });
defineElement(tabs, { prefix: "cookbook" });
defineElement(toolbar, { prefix: "cookbook" });

declare global {
  interface HTMLElementTagNameMap {
    "cookbook-popover": UniElement<typeof popover>;
    "cookbook-dialog": UniElement<typeof dialog>;
    "cookbook-tabs": UniElement<typeof tabs>;
    "cookbook-toolbar": UniElement<typeof toolbar>;
  }
}
