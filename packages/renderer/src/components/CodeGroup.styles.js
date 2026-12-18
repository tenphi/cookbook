import { configureCookbookStates } from "./tasty-states.js";
import { extendComponent } from "../define-component.js";
import { CodeTabsRoot } from "./CodeTabs.styles.js";

configureCookbookStates();

/**
 * Code tabs for snippets written as data: one card with the tab row, one copy
 * control for the open tab, and each snippet on the code's own surface. It
 * keeps CodeTabs' parts, so `theme.styles.CodeGroup` styles code groups apart
 * from an Example's sources.
 */
export const CodeGroupRoot = extendComponent("CodeGroup", CodeTabsRoot, {
  "data-element": "CodeGroup",
  styles: {},
});
