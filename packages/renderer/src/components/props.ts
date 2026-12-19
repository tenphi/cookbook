export interface CardProps {
  title?: string;
  href?: string;
}
export interface LogoProps {
  label?: string;
  decorative?: boolean;
  class?: string;
}
export interface PreviewProps {
  title: string;
  html?: string;
  css?: string;
  javascript?: string;
  /** Public-directory paths, such as `/demo/button.js`, inlined as classic scripts before `javascript`. */
  scripts?: string[];
  /** The frame's minimum height as a CSS length, such as `18rem`; defaults to `10rem`. */
  height?: string;
  /** Room below the content of a preview that runs scripts, as a CSS length such as `12rem`, for overlays like a listbox; defaults to `0`. */
  buffer?: string;
}
export interface ExampleProps extends PreviewProps {
  /** `stacked` (default) puts the sources under the preview; `side-by-side` puts them beside it on wide enough pages. */
  layout?: "stacked" | "side-by-side";
  /** Show width controls that resize this preview only. */
  resize?: boolean;
  /** Show a control that reloads this preview and restores its width. */
  reset?: boolean;
  /** A URL for an "Open in Playground" link, used as written. */
  playground?: string;
  /** Tell the preview the reader's light or dark scheme and contrast through `data-theme` and `data-contrast` on its root. */
  appearance?: boolean;
}
export type CardGridProps = Record<string, never>;
export type StepsProps = Record<string, never>;
export interface TabsProps {
  label?: string;
}
export interface TabProps {
  label: string;
}
export interface CalloutProps {
  title?: string;
  kind?: "note" | "tip" | "caution" | "danger";
}
export interface CodeGroupProps {
  label?: string;
  items: Array<{ label: string; code: string; language?: string }>;
}
