import checkIcon from "../icons/check.svg?raw";
import copyIcon from "../icons/copy.svg?raw";
import { svgIconUrl } from "./svg-icon.js";
import { configureCookbookStates } from "./tasty-states.js";
import { extendComponent } from "../define-component.js";
import { TabsRoot } from "./Tabs.styles.js";

configureCookbookStates();

/**
 * Tabs of code in one card: the tab row ends with one copy control for the open
 * tab, and each panel is the code's own surface. It keeps Tabs' list, buttons
 * and their customization.
 */
export const CodeTabsRoot = extendComponent("CodeTabs", TabsRoot, {
  "data-element": "CodeTabs",
  styles: {
    "$copy-button-size": "2rem",
    display: "grid",
    gridColumns: "minmax(0, 1fr) auto",
    fill: "#surface-2",
    CopyButton: {
      $: ">",
      alignSelf: "center",
      display: "grid",
      placeItems: "center",
      inlineSize: "$copy-button-size $copy-button-size initial",
      blockSize: "$copy-button-size $copy-button-size initial",
      inlineMargin: "1x end",
      padding: "0",
      color: {
        "": "#text-soft",
        "@own(:hover)": "#text",
        "copy-state=copied": "#green-text",
      },
      border: true,
      // Recolor only; the border's width and style stay as set above.
      // eslint-disable-next-line tasty/prefer-shorthand-property
      borderColor: { "": null, "copy-state=copied": "#green" },
      fill: {
        "": "#surface-3",
        "@own(:hover)": "#surface-3-hover",
        "@own(:active)": "#surface-3-pressed",
      },
      shadow: "$button-shadow",
      radius: "1r",
      cursor: "pointer",
      transition: "color, fill",
      hide: { "": null, "@own([hidden])": true },
    },
    CopyIcon: {
      $: "> CopyButton >",
      display: "block",
      inlineSize: "1rem",
      blockSize: "1rem",
      fill: "#current",
      // The imported SVGs are encoded at build time and never evaluated in the browser.
      mask: {
        "": `url("${svgIconUrl(copyIcon)}") center / contain no-repeat`,
        "copy-state=copied": `url("${svgIconUrl(checkIcon)}") center / contain no-repeat`,
      },
    },
    // Not "Panel": the page layout styles every descendant Panel.
    CodePanel: {
      $: ">",
      gridColumn: "1 / -1",
      blockBorder: "1bw solid #border start",
      fill: "#syntax-bg",
      hide: { "": null, "@own([hidden])": true },
    },
    Label: {
      // Names each panel while the tabs are not running.
      $: "> CodePanel >",
      "$margin-block-start": "0",
      "$margin-block-end": "0",
      blockMargin: "$margin-block-start $margin-block-end",
      inlineMargin: "0",
      padding: "1x 2x",
      preset: "small / strong",
      color: "#text",
      fill: "#surface-2",
      hide: { "": null, "@own([hidden])": true },
    },
    Code: {
      // The panel is the code's surface: no box of its own, and no room kept
      // for a copy control inside it.
      $: "> CodePanel MarkdownCodeBlock > pre",
      border: "0",
      radius: "0",
      inlinePadding: { "": "2x", "@own([data-diff])": "0" },
      blockPadding: "1.5x",
      blockSize: "min 0",
    },
    Disclosure: {
      $: "> CodePanel > details",
      blockBorder: "1bw solid #border start",
    },
    Summary: {
      $: "> CodePanel > details > summary",
      padding: "1x 2x",
      preset: "small",
      color: { "": "#text-soft", "@own(:hover)": "#text" },
      fill: "#surface-2",
      cursor: "pointer",
    },
  },
});
