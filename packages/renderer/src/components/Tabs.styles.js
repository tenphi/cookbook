import { configureCookbookStates } from "./tasty-states.js";
import { defineComponent } from "../define-component.js";

configureCookbookStates();

/**
 * A tab group in one card, run by UniAria's tabs as `<cookbook-tabs>`. Until
 * the element starts, and without JavaScript, the list stays hidden and every
 * panel shows.
 */
export const TabsRoot = defineComponent("Tabs", {
  as: "cookbook-tabs",
  "data-element": "Tabs",
  styles: {
    display: "block",
    "$margin-block-start": "2x",
    "$margin-block-end": "2x",
    blockMargin: "$margin-block-start $margin-block-end",
    inlineMargin: "0",
    border: true,
    radius: "1cr",
    overflow: "clip",
    fill: "#surface",
    List: {
      $: "> List",
      hide: { "": null, "!:defined": true },
      padding: "1x",
      display: "flex",
      gap: "1x",
      overflow: "auto",
      fill: "#surface-2",
    },
    Tab: {
      $: "> List > Tab",
      "$margin-block-start": "0",
      "$margin-block-end": "0",
      blockMargin: "$margin-block-start $margin-block-end",
      inlineMargin: "0",
      preset: "navigation",
      padding: "1x 2x",
      border: "0",
      radius: "1r",
      color: { "": "#text", "@own([data-selected])": "#accent-surface-text" },
      fill: { "": "#clear", "@own([data-selected])": "#accent-surface" },
      outline: {
        "": null,
        "@own(:focus-visible | [data-focus-visible])":
          "$outline-width #focus / ($outline-offset * -1)",
      },
      cursor: "pointer",
      whiteSpace: "nowrap",
    },
    Panel: {
      // A direct child selector outranks prose block spacing, which would
      // otherwise separate every panel from the tab list.
      $: "> Panel",
      "$margin-block-start": "0",
      "$margin-block-end": "0",
      blockMargin: "$margin-block-start $margin-block-end",
      // Once the tabs run, the one open panel is divided from the tab row.
      blockBorder: { "": null, ":defined": "1bw solid #border start" },
      outline: {
        "": null,
        "@own(:focus-visible)":
          "$outline-width #focus / ($outline-offset * -1)",
      },
      hide: { "": null, "@own([hidden])": true },
    },
  },
  elements: { List: "div", Tab: "button" },
});
