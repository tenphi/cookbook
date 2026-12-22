import { configureCookbookStates } from "./tasty-states.js";
import { defineComponent } from "../define-component.js";
import { previewCardStyles, previewFrameStyles } from "./Preview.styles.js";

configureCookbookStates();

const exampleElements = {
  Body: "div",
  Showcase: "div",
  Demo: "div",
  // UniAria's toolbar host: it runs the Toolbar inside it, the root part.
  Caption: "cookbook-toolbar",
  // Not `Title`: that is a UniAria part, and this sits in the toolbar host.
  Name: "strong",
  Toolbar: "div",
  Widths: "div",
  Width: "output",
  Control: "button",
  Stage: "div",
  Viewport: "div",
  Frame: "iframe",
  ResizeHandle: "div",
  Outcome: "div",
};

// Every part is a child path from the root: the outcome and the source tabs
// hold authored content and other components, whose own parts may share these
// names (a tab's Body, a callout's Title).
const SHOWCASE = ">Body>Showcase>";
const DEMO = `${SHOWCASE}Demo>`;
const CAPTION = `${DEMO}Caption>`;
const VIEWPORT = `${DEMO}Stage>Viewport>`;

export const ExampleRoot = defineComponent("Example", {
  as: "figure",
  "data-element": "Example",
  styles: {
    margin: "0",
    // Side by side needs room for two readable columns, wherever the page puts
    // the example, so the layout follows the example's own width.
    containerType: "inline-size",
    Body: {
      $: ">",
      display: "grid",
      gridColumns: {
        "": "minmax(0, 1fr)",
        "layout=side-by-side & @(w >= 48rem)": "minmax(0, 1fr) minmax(0, 1fr)",
      },
      gap: "2x",
      alignItems: "start",
    },
    Showcase: {
      $: ">Body>",
      display: "grid",
      gap: "1.5x",
    },
    Demo: {
      $: SHOWCASE,
      // eslint-disable-next-line tasty/no-style-spread -- The demo is Preview's card, defined once there.
      ...previewCardStyles,
    },
    Caption: {
      $: DEMO,
      display: "flex",
      flow: "row wrap",
      alignItems: "center",
      gap: "1x 2x",
      padding: "1x 2x",
      preset: "small",
      fill: "#surface-2",
    },
    Name: {
      $: CAPTION,
      flexGrow: "1",
      preset: "small / strong",
    },
    Toolbar: {
      $: CAPTION,
      display: "flex",
      flow: "row wrap",
      alignItems: "center",
      gap: "1x",
    },
    Widths: {
      $: `${CAPTION}Toolbar>`,
      display: "flex",
      flow: "row wrap",
      alignItems: "center",
      gap: "0.5x",
      hide: { "": null, "@own([hidden])": true },
    },
    Width: {
      $: `${CAPTION}Toolbar>Widths>`,
      inlinePadding: "1x",
      preset: "small",
      color: "#text-soft",
      whiteSpace: "nowrap",
    },
    Control: {
      // In the toolbar and in its width group.
      $: `${CAPTION}Toolbar`,
      display: "inline-flex",
      alignItems: "center",
      // Every button on the page has the control height; links match it.
      blockSize: "min $control-height",
      padding: "0.5x 1x",
      border: true,
      radius: "1r",
      color: {
        "": "#text",
        '@own([aria-pressed="true"])': "#accent-surface-text",
      },
      fill: {
        "": "#surface-3",
        "@own(:hover)": "#surface-3-hover",
        "@own(@pressed)": "#surface-3-pressed",
        '@own([aria-pressed="true"])': "#accent-surface",
      },
      shadow: {
        "": "$button-shadow",
        '@own([aria-pressed="true"])': "$button-primary-shadow",
      },
      // Recolor only, so a pressed width keeps the control's size.
      // eslint-disable-next-line tasty/prefer-shorthand-property
      borderColor: {
        "": null,
        "@own(:hover)": "#border-strong",
      },
      outline: {
        "": null,
        "@own(:focus-visible)": "$outline-width solid #focus / $outline-offset",
      },
      preset: "small",
      textDecoration: "none",
      whiteSpace: "nowrap",
      cursor: "pointer",
      transition: "color, fill, border, shadow",
      hide: { "": null, "@own([hidden])": true },
    },
    Stage: {
      $: DEMO,
      padding: "2x",
      overflow: "auto",
      fill: { "": "#surface", resizable: "#surface-2" },
    },
    Viewport: {
      $: `${DEMO}Stage>`,
      position: "relative",
      // The page sets a chosen width; the stage stays its widest.
      inlineSize: "initial 100% 100%",
      fill: "#surface",
    },
    Frame: {
      $: VIEWPORT,
      // eslint-disable-next-line tasty/no-style-spread -- The frame is Preview's frame, defined once there.
      ...previewFrameStyles,
      // The handle captures the pointer only from the next move on. A quick
      // drag lands that move on the frame, which would then keep the drag.
      pointerEvents: { "": null, resizing: "none" },
    },
    ResizeHandle: {
      $: VIEWPORT,
      position: "absolute",
      blockInset: "0",
      // In the stage's padding, just past the frame's end edge.
      inlineInset: "-2x end",
      inlineSize: "2x",
      display: "grid",
      placeItems: "center",
      cursor: "ew-resize",
      // Dragging on a touch screen moves the handle, not the page.
      touchAction: "none",
      hide: { "": null, "@own([hidden])": true },
    },
    Grip: {
      $: `${VIEWPORT}ResizeHandle::before`,
      content: '""',
      inlineSize: "0.5x",
      blockSize: "4x",
      radius: "round",
      fill: {
        "": "#border-strong",
        resizing: "#accent-surface",
      },
    },
    Outcome: {
      // The showcase's gap alone separates the outcome from the demo, as the
      // grid's does for the source tabs.
      $: SHOWCASE,
      "$margin-block-start": "0",
      "$margin-block-end": "0",
      blockMargin: "$margin-block-start $margin-block-end",
      inlinePadding: "0.5x",
    },
    CodeTabs: {
      // The source tabs sit in the grid, whose gap alone separates them from
      // the demo, so side-by-side columns start level.
      $: ">Body>",
      "$margin-block-start": "0",
      "$margin-block-end": "0",
      blockMargin: "$margin-block-start $margin-block-end",
    },
  },
  elements: exampleElements,
});
