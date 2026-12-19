import { configureCookbookStates } from "./tasty-states.js";
import { extendComponent } from "../define-component.js";
import { CalloutRoot } from "./Callout.styles.js";

configureCookbookStates();

/**
 * The note left at a section's old fragment after `redirects` moved it to
 * another page. It shows only as the URL's target, for readers without
 * JavaScript; with it, the page follows the link at once.
 */
export const MovedSectionRoot = extendComponent("MovedSection", CalloutRoot, {
  "data-element": "MovedSection",
  styles: {
    hide: { "": true, ":target": false },
  },
});
