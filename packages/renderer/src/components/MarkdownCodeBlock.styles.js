import { useGlobalStyles } from "@tenphi/tasty";
import checkIcon from "../icons/check.svg?raw";
import copyIcon from "../icons/copy.svg?raw";
import { resolveComponentStyles } from "./component-styles.js";
import { svgIconUrl } from "./svg-icon.js";
import { configureCookbookStates } from "./tasty-states.js";

configureCookbookStates();

export function MarkdownCodeBlockStyles() {
  useGlobalStyles(
    ".td-code-block.td-code-block",
    resolveComponentStyles("MarkdownCodeBlock", {
      "$copy-button-size": "2rem",
      display: "block",
      position: "relative",
      inlineSize: "min 0",
      Pre: {
        $: "> pre",
        "$margin-block-start": "0",
        "$margin-block-end": "0",
        blockMargin: "$margin-block-start $margin-block-end",
        inlineMargin: "0",
        inlinePadding: "1rem 3.75rem",
        // Balance a single code line around the copy control, including the border.
        // A screen draws a border thinner than a device pixel one device pixel
        // wide, which no calc() can read. So the padding leaves room for at least
        // `1px`, and the minimum size with centered content takes up the rest.
        blockPadding:
          // eslint-disable-next-line tasty/consistent-token-usage -- the widest border a sub-pixel `$border-width` can draw at 1x
          "max(0px, ($copy-button-size - 1lh) / 2 + 1x - max(1bw, 1px))",
        blockSize: "min ($copy-button-size + 2x)",
        alignContent: "center",
        overflowX: "auto",
        color: "#syntax-text",
        border: true,
        fill: "#syntax-bg",
        radius: "1cr",
        tabSize: "2",
      },
      CopyButton: {
        // Following the pre outranks prose block spacing, which would otherwise
        // offset the button from the corner in some stylesheet orders.
        $: "> pre + CopyButton",
        position: "absolute",
        zIndex: "1",
        blockInset: "1x start",
        inlineInset: "1x end",
        "$margin-block-start": "0",
        "$margin-block-end": "0",
        blockMargin: "$margin-block-start $margin-block-end",
        inlineMargin: "0",
        display: "grid",
        placeItems: "center",
        inlineSize: "$copy-button-size $copy-button-size initial",
        blockSize: "$copy-button-size $copy-button-size initial",
        padding: "0",
        color: "#text-soft",
        border: true,
        fill: "#surface-2",
        shadow: "$button-shadow",
        radius: "1r",
        preset: "small / strong",
        cursor: "pointer",
        transition: "color, fill",
      },
      HoverCopyButton: {
        // Match CopyButton's selector weight so this overlay still applies.
        $: '> pre + [data-element="CopyButton"]',
        color: { "": null, "@own(:hover)": "#text" },
        fill: {
          "": null,
          "@own(:hover)": "#surface-2-hover",
        },
      },
      CopiedButton: {
        $: '> pre + [data-element="CopyButton"]',
        color: {
          "": null,
          "copy-state=copied": "#green-text",
        },
        // Recolor only; CopyButton owns the border width and style, including theme overrides.
        // eslint-disable-next-line tasty/prefer-shorthand-property
        borderColor: {
          "": null,
          "copy-state=copied": "#green",
        },
      },
      CopyIcon: {
        $: "> CopyButton > CopyIcon",
        display: "block",
        inlineSize: "1rem",
        blockSize: "1rem",
        fill: "#current",
        // The imported SVG is encoded at build time and never evaluated in the browser.
        // eslint-disable-next-line tasty/no-runtime-styles-mutation
        mask: `url("${svgIconUrl(copyIcon)}") center / contain no-repeat`,
      },
      CopiedIcon: {
        $: '> CopyButton > [data-element="CopyIcon"]',
        mask: {
          "": null,
          // SVG encoding runs only during the server build.
          // eslint-disable-next-line tasty/no-runtime-styles-mutation
          "copy-state=copied": `url("${svgIconUrl(checkIcon)}") center / contain no-repeat`,
        },
      },
      Code: { $: "pre code", padding: "0", color: "inherit", fill: "#clear" },
      Diff: { $: "pre", inlinePadding: { "": null, diff: "0" } },
      DiffCode: {
        $: "pre code",
        display: { "": null, diff: "block" },
        inlineSize: {
          "": null,
          diff: "100% max-content initial",
        },
        // Zero line height removes gaps between block diff lines; the tight modifier would not.
        lineHeight: { "": null, diff: "0" },
      },
      DiffLine: {
        $: "pre > code > [data-element=Line]",
        display: { "": null, diff: "block" },
        position: { "": null, "line-marks": "relative" },
        inlinePadding: {
          "": null,
          diff: "1rem",
        },
        // Every line of a block with line marks has the same start edge, so
        // a colored edge marks a line without moving its code. It is a mark,
        // not a border: it scales with the gap, like the line's padding, and
        // keeps its width when $border-width changes.
        inlineBorder: { "": null, "line-marks": ".375x solid #clear start" },
        preset: { "": null, diff: "code" },
      },
      EmptyDiffLine: {
        $: "pre > code > Line:empty::before",
        content: { "": null, diff: '"\\200b"' },
      },
      // A diff fence's lines are tinted: their text is #green-text and
      // #red-text, which keep their contrast there. Line marks in other
      // languages keep the code's own surface, where the syntax colors keep
      // theirs, and color the line's start edge instead.
      InsertedLine: {
        $: "pre > code > [data-element=Line]",
        fill: {
          "": null,
          "diff & @own(inserted)": "#green-surface",
          "line-marks": null,
        },
        // Recolor only; DiffLine owns the edge's width and style.
        // eslint-disable-next-line tasty/prefer-shorthand-property
        borderColor: { "": null, "line-marks & @own(inserted)": "#green-text" },
      },
      DeletedLine: {
        $: "pre > code > [data-element=Line]",
        fill: {
          "": null,
          "diff & @own(deleted)": "#red-surface",
          "line-marks": null,
        },
        // eslint-disable-next-line tasty/prefer-shorthand-property
        borderColor: { "": null, "line-marks & @own(deleted)": "#red-text" },
      },
      MarkedLine: {
        $: "pre > code > [data-element=Line]",
        fill: {
          "": null,
          "diff & @own(marked)": "#accent-surface-subtle",
          "line-marks": null,
        },
        // eslint-disable-next-line tasty/prefer-shorthand-property
        borderColor: { "": null, "line-marks & @own(marked)": "#accent-text" },
      },
      // Lines a fence's ins= and del= mark have no +/- of their own, so a
      // marker in the padding keeps the change readable without color.
      InsertedMarker: {
        $: "pre > code > [data-element=Line][data-inserted]::after",
        content: { "": null, "line-marks": '"+"' },
        position: { "": null, "line-marks": "absolute" },
        inlineInset: { "": null, "line-marks": "0.25rem start" },
        color: { "": null, "line-marks": "#green-text" },
      },
      DeletedMarker: {
        $: "pre > code > [data-element=Line][data-deleted]::after",
        content: { "": null, "line-marks": '"-"' },
        position: { "": null, "line-marks": "absolute" },
        inlineInset: { "": null, "line-marks": "0.25rem start" },
        color: { "": null, "line-marks": "#red-text" },
      },
    }),
  );
  return null;
}
