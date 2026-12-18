import { configureCookbookStates } from "./tasty-states.js";
import { defineComponent } from "../define-component.js";

configureCookbookStates();

/**
 * One panel of a `Tabs`, marked as UniAria's tab panel. Its heading names it
 * while the tabs aren't running: UniAria writes `data-orientation` on every
 * part once they are, and the tab then names the panel.
 */
export const TabRoot = defineComponent("Tab", {
  as: "section",
  "data-element": "Panel",
  styles: {
    hide: { "": null, "[hidden]": true },

    "$margin-block-start": "0",
    "$margin-block-end": "0",
    blockMargin: "$margin-block-start $margin-block-end",
    inlineMargin: "0",
    padding: "2x",
    Heading: {
      $: "> Heading",
      "$margin-block-start": "0",
      "$margin-block-end": "1x",
      blockMargin: "$margin-block-start $margin-block-end",
      inlineMargin: "0",
      preset: "h3",
      hide: { "": null, "[data-orientation]": true },
    },
    Body: {
      // The sibling selector outranks prose block spacing, so content starts at
      // the panel padding while the heading is hidden.
      $: "> Heading + Body",
      "$margin-block-start": "0",
      "$margin-block-end": "0",
      blockMargin: "$margin-block-start $margin-block-end",
    },
  },
  elements: { Heading: "h3", Body: "div" },
});
