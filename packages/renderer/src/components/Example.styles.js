import { configureCookbookStates } from "./tasty-states.js";
import { defineComponent } from "../define-component.js";

configureCookbookStates();

const exampleElements = {
  Body: "div",
  Showcase: "div",
  Demo: "div",
  Caption: "div",
  Title: "strong",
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
      overflow: "clip",
      color: "#text",
      border: true,
      radius: "1cr",
      fill: "#surface",
      "$resting-shadow-offset": "1px",
      "$resting-shadow-blur": "2px",
      shadow: "0 $resting-shadow-offset $resting-shadow-blur #shadow",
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
    Title: {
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
        "@own(:active)": "#surface-3-pressed",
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
      display: "block",
      width: "100%",
      // As in Preview: a scripted frame fits its content (client/preview-height.ts)
      // between its minimum height and the window's height.
      height: "10rem 100vh",
      border: "0",
      fill: "#surface",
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

/**
 * Render-time styles for one example's `height` prop, a validated CSS length.
 * It replaces the minimum height and keeps the window-height cap.
 */
export function exampleHeightStyles(height) {
  return { Frame: { height: `${height} 100vh` } };
}
