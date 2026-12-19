import { useGlobalStyles } from "@tenphi/tasty";
import { resolveComponentStyles } from "./component-styles.js";
import { configureCookbookStates } from "./tasty-states.js";

configureCookbookStates();

export function MarkdownTableStyles() {
  useGlobalStyles(
    ".cookbook-markdown-content:where(*)",
    resolveComponentStyles("MarkdownTable", {
      Table: {
        $: "table",
        inlineSize: "100%",
        borderCollapse: "separate",
        borderSpacing: "0",
        color: "#text-soft",
        preset: "small",
        border: true,
        radius: "1cr",
      },
      Cell: {
        $: "th, td",
        padding: "1.5x 2x",
        verticalAlign: "top",
        // A column is at least as wide as its longest word or inline code, and
        // the table scrolls (Scroll) when the columns don't fit. `anywhere`,
        // which a site may set on its prose, would let columns shrink to a
        // character and break short words with room to spare.
        overflowWrap: "break-word",
        textAlign: {
          "": null,
          "@own(align=left)": "left",
          "@own(align=center)": "center",
          "@own(align=right)": "right",
        },
        // Change only color; border widths and styles belong to other rules or theme overrides.
        // eslint-disable-next-line tasty/prefer-shorthand-property
        borderColor: "#border",
      },
      LastBodyRowCell: {
        $: "tbody td",
        // Clear only the last row's end border; the theme may configure its start border.
        // eslint-disable-next-line tasty/prefer-shorthand-property
        borderBlockEnd: { "": null, "@own(:is(tr:last-child >))": "0" },
      },
      HeaderCell: {
        $: "th",
        color: "#text",
        fill: "#surface-2",
        textAlign: { "": "start", "@own(align)": null },
        // Round only the header row's outer corners: the first cell's top start
        // and the last cell's top end, so adjacent cells meet square in either
        // direction. Tasty's `radius` names physical corners only.
        borderStartStartRadius: {
          "": null,
          "@own(:is(thead:first-child tr:first-child > :first-child))":
            "(1cr - 1bw)",
        },
        borderStartEndRadius: {
          "": null,
          "@own(:is(thead:first-child tr:first-child > :last-child))":
            "(1cr - 1bw)",
        },
      },
      Scroll: {
        $: "Scroll",
        inlineSize: "initial 100% 100%",
        overflow: "auto",
        scrollbar: "thin",
      },
    }),
  );
  return null;
}
