import { useGlobalStyles } from "@tenphi/tasty";
import { resolveComponentStyles } from "./component-styles.js";
import { configureCookbookStates } from "./tasty-states.js";

configureCookbookStates();

export function MarkdownInlineCodeStyles() {
  useGlobalStyles(
    ".cookbook-markdown-content code:not(:where(pre *, [data-not-content] *))",
    resolveComponentStyles("MarkdownInlineCode", {
      padding: "0.125rem 0.375rem",
      color: "#text-soft",
      fill: "#surface-3",
      preset: "inline-code",
      radius: "0.65r",
      // A table scrolls when its columns don't fit (MarkdownTable's Scroll),
      // so code in a cell keeps to one line, hyphens included.
      whiteSpace: { "": null, ":is(th *, td *)": "nowrap" },
    }),
  );
  return null;
}
