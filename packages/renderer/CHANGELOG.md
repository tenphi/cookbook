# @tenphi/renderer

## 0.36.2

### Patch Changes

- [#252](https://github.com/tenphi/cookbook/pull/252) [`deabe52`](https://github.com/tenphi/cookbook/commit/deabe5246455c28501d658cfdc9cd6fdf9c05d75) Thanks [@tenphi](https://github.com/tenphi)! - The first tap or click on a header menu, such as Appearance, or on the mobile
  menu button is no longer lost when the menu's script finishes loading before the
  finger or mouse button is lifted. Before, it did nothing, and a second one was
  needed. UniAria is updated to 0.20.1.
- Updated dependencies []:
  - @tenphi/docs@0.36.2

## 0.36.1

### Patch Changes

- [#250](https://github.com/tenphi/cookbook/pull/250) [`a88d430`](https://github.com/tenphi/cookbook/commit/a88d43027e4efe144d5db14cffb9559a5bc8d954) Thanks [@tenphi](https://github.com/tenphi)! - A mouse press on a header button, such as Appearance or Language, or on a tab no
  longer shows the keyboard focus ring when it is the first thing pressed on a
  page. The ring still shows for the keyboard, also when a key follows the press,
  as when Escape closes the menu. UniAria is updated to 0.20.0.

  The focus rings of `Document.FocusRing` and `Tabs.Tab` now follow UniAria's
  `data-focus-visible` as well as the browser's `:focus-visible`, so their state
  key is `@own(:focus-visible | [data-focus-visible])`. If `theme.styles` changes
  their `outline` with `@own(:focus-visible)`, use the new key.

- Updated dependencies []:
  - @tenphi/docs@0.36.1

## 0.36.0

### Minor Changes

- [#247](https://github.com/tenphi/cookbook/pull/247) [`b2c90ed`](https://github.com/tenphi/cookbook/commit/b2c90ed063ebf1f6ce71b9ea5feb0a757f2b5ac6) Thanks [@tenphi](https://github.com/tenphi)! - The header popovers (Version, Language, Appearance, and More) and the mobile
  drawer now run on UniAria's popover, loaded when a reader first points at,
  focuses, or presses one of their buttons. Pages load about 4 KB less JavaScript
  up front. The popovers and the drawer also open and close without JavaScript, or
  when the script fails to load.

  Search opened with its shortcut over the drawer or a popover now returns focus
  to the button that opened it.

  If you style, script, or replace these components, see
  [0.35.x to 0.36](https://cookbook.tenphi.me/migration/#035x-to-036) for the
  changed open state, markup, and attributes, and the removed
  `client/popover-motion.js`.

### Patch Changes

- [#248](https://github.com/tenphi/cookbook/pull/248) [`65d3a23`](https://github.com/tenphi/cookbook/commit/65d3a2389e2fed8d1235f65f12c88a7220563f97) Thanks [@tenphi](https://github.com/tenphi)! - A quick drag of an `Example`'s resize handle over its preview no longer gets
  stuck in Chromium. The preview now follows the pointer at any speed and stops
  when you release it.
- Updated dependencies []:
  - @tenphi/docs@0.36.0

## 0.35.4

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.35.4

## 0.35.3

### Patch Changes

- [#240](https://github.com/tenphi/cookbook/pull/240) [`8f95ddd`](https://github.com/tenphi/cookbook/commit/8f95ddd375421a76ebdbcd9bbaed488b71a7b711) Thanks [@tenphi](https://github.com/tenphi)! - Controls no longer look pressed after a touch scrolls the page on iPad and
  iPhone. A touch that starts a scroll sets `:active` without `:hover`, and iOS
  Safari can leave it set, so code copy buttons, Download Markdown and the
  Previous and Next links kept their lighter pressed fill. Pressed styles now use
  a new shared `@pressed` state, `:active` with `:hover` or `:focus-visible`, in
  page actions, page navigation, code tab and Example copy buttons, Search, the
  search and mobile menu buttons, linked Cards, and the Appearance and Language
  menus. Use `@pressed` (`@own(@pressed)` in a sub-element) for pressed styles in
  your own components.

  Page actions, page navigation, the Preview code toggle, the Search close button
  and the Appearance and Language menus also show their pressed fill again under
  the mouse: their hover fill used to win while pressed.

- Updated dependencies []:
  - @tenphi/docs@0.35.3

## 0.35.2

### Patch Changes

- [#238](https://github.com/tenphi/cookbook/pull/238) [`3411187`](https://github.com/tenphi/cookbook/commit/3411187e313c1e6e5e2c5b980a9d9cd241b2ecd6) Thanks [@tenphi](https://github.com/tenphi)! - Polish page controls, code tabs and tables:

  - **Page actions:** the Download Markdown link is as tall as the Copy as Markdown button.
  - **Previous and next page links** get the outline button shadow, like the page actions above them.
  - **Code tabs:** the copy button in an `Example`'s or a `CodeGroup`'s tab row centers its icon in Safari too.
  - **Tables:** inline code in a cell stays on one line, and a cell keeps its words whole even when a site lets its prose break anywhere. A table that doesn't fit scrolls instead of squeezing its columns.

- Updated dependencies []:
  - @tenphi/docs@0.35.2

## 0.35.1

### Patch Changes

- [#236](https://github.com/tenphi/cookbook/pull/236) [`3ca8e44`](https://github.com/tenphi/cookbook/commit/3ca8e4495721347468b69b3b5558fb492bf8d0f3) Thanks [@tenphi](https://github.com/tenphi)! - MDX pages can import `Example` and other components from `@tenphi/cookbook/components` when the Astro site has its own `package.json` and Cookbook is installed in a parent folder. Building the site no longer fails with an unknown `.astro` file extension.

- Updated dependencies []:
  - @tenphi/docs@0.35.1

## 0.35.0

### Minor Changes

- [#221](https://github.com/tenphi/cookbook/pull/221) [`76526fc`](https://github.com/tenphi/cookbook/commit/76526fc95c82e01baf9e10f9bc79b6f559436d4a) Thanks [@tenphi](https://github.com/tenphi)! - A single-line code block stays centered on its copy button at any pixel density. Outline and primary buttons get a soft resting shadow from two new theme tokens, `$button-shadow` and `$button-primary-shadow`. The outline shadow uses the `shadow` color. The primary one uses a new `accent-shadow` palette role, cast by the accent fill, so it is deeper than `shadow` in light and lighter in dark. Both stay transparent in high contrast. To keep buttons flat, set the two shadow tokens to `"none"`.

- [#235](https://github.com/tenphi/cookbook/pull/235) [`20ae767`](https://github.com/tenphi/cookbook/commit/20ae76755fd747fa636c51a5a680e626d0d6737b) Thanks [@tenphi](https://github.com/tenphi)! - Code fences can show code from a file your tests run, so a lesson cannot drift from it. Leave a fence empty and name the file relative to the page, as in ` ```tsx file="./examples/Field.tsx" region="hover" `, in Markdown and MDX alike. `region` picks the lines between VS Code's `#region hover` and `#endregion hover` comments, in any common comment syntax and with spaces allowed in the name, and drops the markers and the shared indentation; without it, the fence shows the whole file. `full` adds the whole file after the excerpt in a disclosure. The page, its copy button and its Markdown copy show the same code, and the Markdown copy reads on its own without the file. `astro dev` refreshes a page when a file it includes changes. Every fence can also mark lines: `{1,4-6}` or `mark={1,4-6}` marks them with an accent edge, and `ins={2}` and `del={3}` mark them as inserted or deleted, with a green or red edge and a `+` or `-`; the code keeps its own background, so its syntax colors keep their contrast, and the copy button leaves out deleted lines. Files stay inside the page's source root, symbolic links included, and a package's pages include only its own files. The build and `cookbook doctor` report a missing file or region, a repeated region name, unbalanced markers, a fence that also has its own code, and a file that is too large or not UTF-8 text, with the page and the fence's line. Style the marks with the new `MarkedLine`, `InsertedMarker` and `DeletedMarker` parts of `theme.styles.MarkdownCodeBlock`.

- [#221](https://github.com/tenphi/cookbook/pull/221) [`76526fc`](https://github.com/tenphi/cookbook/commit/76526fc95c82e01baf9e10f9bc79b6f559436d4a) Thanks [@tenphi](https://github.com/tenphi)! - Borders are a `0.5px` hairline on screens of 2dppx and up, such as Retina displays. The default `$border-width` (the `bw` unit) is `0.5px` there and stays `1px` on lower-density screens, where a browser would round a `0.5px` border up to a whole device pixel while sizes built from `bw` stay `0.5px`, and in high contrast, where a thinner line is harder to see. Where the hairline is drawn, `#border` and `#border-strong` step a quarter further from the surface so the thinner line stays as visible. A site that sets `$border-width` gets that width on every screen with the regular border colors; remove the token to get the hairline. `"$border-width"` in `DEFAULT_THEME_TOKENS` is now a Tasty state map, which `theme.tokens` does not accept, so a theme editor resets it by removing the token. For the same reason, a value in `ResolvedDocsTheme.tokens` is typed as a single value or a state map.

- [#235](https://github.com/tenphi/cookbook/pull/235) [`20ae767`](https://github.com/tenphi/cookbook/commit/20ae76755fd747fa636c51a5a680e626d0d6737b) Thanks [@tenphi](https://github.com/tenphi)! - Add `Example` to `@tenphi/cookbook/components`: a live preview, the outcome a reader should notice and the code behind it in one figure. It takes every `Preview` prop and runs the preview in the same sandboxed iframe. Its Markdown children become the outcome, and each code fence, fences filled from files included, becomes a source tab named by its `title` or language, with one copy button beside the tabs for the open tab. `layout="side-by-side"` puts the sources beside the preview on wide pages. `resize` adds 390 px, 768 px and full-width buttons and a drag handle that resize that preview only, `reset` adds a button that reloads it, and `playground` adds an "Open in Playground" link used as written. The controls are one toolbar, run by UniAria: Tab stops on it once, and the arrow keys, Home and End move between them. With `appearance`, the preview's root gets `data-theme` and `data-contrast` and follows the reader's color scheme and contrast. Without JavaScript the controls stay hidden and every source stays readable under its own label, and the page's Markdown keeps the outcome and the fences in the order written. Style it with `theme.styles.Example` and the source tabs with `theme.styles.CodeTabs`, which code groups build on too; translate the new `exampleSources`, `previewWidth`, `fullWidth`, `resetPreview` and `openInPlayground` messages.

- [#235](https://github.com/tenphi/cookbook/pull/235) [`20ae767`](https://github.com/tenphi/cookbook/commit/20ae76755fd747fa636c51a5a680e626d0d6737b) Thanks [@tenphi](https://github.com/tenphi)! - Headings can keep their links when their text changes or their section moves. End a heading with `{#change-one-state}` to give it a permanent ID, in Markdown and MDX alike, and add old IDs after it, as in `## Change one state {#change-one-state #extending-vs-replacing-state-maps}`: both URLs reach the section, also without JavaScript, and the address bar, table of contents, permalink and Markdown copy use the first. A `redirects` key with a fragment moves one section of a page that stays to another page, as in `"/dsl#extending-vs-replacing-state-maps": "/states#change-one-state"`: the old page keeps a note at the old fragment, which links on without JavaScript and is followed at once, without a Back loop, with it. The build rewrites links to old IDs and moved sections, and reports invalid or shared IDs, ambiguous or broken moves and cycles. `cookbook check-build` checks that every old ID and moved section still has its anchor. Style the note with `theme.styles.MovedSection`, and translate its title with the `sectionMoved` message. A heading that already ended with a `{#…}` block now takes it as its ID instead of showing it.

- [#235](https://github.com/tenphi/cookbook/pull/235) [`20ae767`](https://github.com/tenphi/cookbook/commit/20ae76755fd747fa636c51a5a680e626d0d6737b) Thanks [@tenphi](https://github.com/tenphi)! - `Tabs` and `CodeGroup` run on UniAria's tabs, like an Example's sources, with the same keyboard support, now also after client-side navigation without a script of Cookbook's own. A code group looks like an Example's sources: one card with the tabs, the code on its own surface, and one copy button beside the tabs for the open snippet, as tall as the tabs. Without JavaScript, every panel and snippet still shows under its label. Their parts follow UniAria's anatomy, so a `theme.styles` override needs a change: `Tabs.Button` is `Tabs.Tab`, with `@own([data-selected])` and `@own(:focus-visible)` states instead of `SelectedButton` and `FocusedButton`; the panels, formerly `Tabs.Tab`, are `Tabs.Panel`; `Tab.HiddenHeading` is gone; and `CodeGroup` takes `CodeTabs`' parts, where `CodeGroup.Pre` still styles each snippet's `pre` and `CodeGroup.MarkdownCodeBlock` and `CodeGroup.Code` are gone. See the upgrade notes for 0.35. UniAria is updated to 0.18.1.

### Patch Changes

- [#235](https://github.com/tenphi/cookbook/pull/235) [`20ae767`](https://github.com/tenphi/cookbook/commit/20ae76755fd747fa636c51a5a680e626d0d6737b) Thanks [@tenphi](https://github.com/tenphi)! - The content area's layout styles no longer reach into page content. `MainContent.Panel`, `Container` and `ContentSpacing` now style only the layout's own panels, so a component whose parts are named `Panel` or `Container` (`data-element="Panel"`) keeps its own padding, width and spacing.

- [#230](https://github.com/tenphi/cookbook/pull/230) [`72a2570`](https://github.com/tenphi/cookbook/commit/72a25702cb9b9400ab4c32f051eff0382b654c88) Thanks [@tenphi](https://github.com/tenphi)! - Markdown tables with several header columns no longer show a notch in the top border between header cells. `MarkdownTable.HeaderCell` rounds only the header row's outer corners, with `borderStartStartRadius` on the first cell and `borderStartEndRadius` on the last, in either writing direction. Override those two properties instead of `radius`.

- [#222](https://github.com/tenphi/cookbook/pull/222) [`ca30c07`](https://github.com/tenphi/cookbook/commit/ca30c07acb6038c81c568d06da463667f86e493c) Thanks [@tenphi](https://github.com/tenphi)! - Update Glaze to 3.3.0 for documentation theme generation.

- [#224](https://github.com/tenphi/cookbook/pull/224) [`9099932`](https://github.com/tenphi/cookbook/commit/909993297f4baf1da4b5d0afb0efe1bad889f10e) Thanks [@tenphi](https://github.com/tenphi)! - Update Glaze to 3.4.0 for documentation theme generation.

- [#230](https://github.com/tenphi/cookbook/pull/230) [`72a2570`](https://github.com/tenphi/cookbook/commit/72a25702cb9b9400ab4c32f051eff0382b654c88) Thanks [@tenphi](https://github.com/tenphi)! - Update Tasty to 3.26.1, Glaze to 3.5.2 and the Tasty ESLint plugin to 1.26.0. The generated CSS of a site looks the same.

  For coding agents: Tasty's and Glaze's harness tools now run each package's own command, so they need `@harnesspm/cli` 0.24.0 or later; an older one skips them with a warning. Tasty adds `tasty:config` and `tasty:config-sync`, and Cookbook's patch of Tasty's "Checking styles" says that both take the same `--setup` as `tasty:styles`, and that `tasty:config` leaves out the names Cookbook's components define on their own roots.

- Updated dependencies [[`76526fc`](https://github.com/tenphi/cookbook/commit/76526fc95c82e01baf9e10f9bc79b6f559436d4a), [`20ae767`](https://github.com/tenphi/cookbook/commit/20ae76755fd747fa636c51a5a680e626d0d6737b), [`76526fc`](https://github.com/tenphi/cookbook/commit/76526fc95c82e01baf9e10f9bc79b6f559436d4a), [`20ae767`](https://github.com/tenphi/cookbook/commit/20ae76755fd747fa636c51a5a680e626d0d6737b), [`20ae767`](https://github.com/tenphi/cookbook/commit/20ae76755fd747fa636c51a5a680e626d0d6737b), [`20ae767`](https://github.com/tenphi/cookbook/commit/20ae76755fd747fa636c51a5a680e626d0d6737b), [`ca30c07`](https://github.com/tenphi/cookbook/commit/ca30c07acb6038c81c568d06da463667f86e493c), [`9099932`](https://github.com/tenphi/cookbook/commit/909993297f4baf1da4b5d0afb0efe1bad889f10e), [`72a2570`](https://github.com/tenphi/cookbook/commit/72a25702cb9b9400ab4c32f051eff0382b654c88)]:
  - @tenphi/docs@0.35.0

## 0.34.2

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.34.2

## 0.34.1

### Patch Changes

- [#216](https://github.com/tenphi/cookbook/pull/216) [`e5c9694`](https://github.com/tenphi/cookbook/commit/e5c9694e7f7d3cd7b5f06674de7a81367a24c41f) Thanks [@tenphi](https://github.com/tenphi)! - A component module beside content outside the site's folder, such as `docs/components/StatusBadge.ts` in a site created with `--source`, can import `@tenphi/cookbook/styling`. Node resolution from that folder could not reach the site's `node_modules`, so `astro dev` and `astro build` failed to resolve the import. Cookbook now resolves its own entries from the site for every importer.

- Updated dependencies []:
  - @tenphi/docs@0.34.1

## 0.34.0

### Minor Changes

- [#210](https://github.com/tenphi/cookbook/pull/210) [`9f0a649`](https://github.com/tenphi/cookbook/commit/9f0a649602d19eb2ab87e751fd6a9c356b6a8c01) Thanks [@tenphi](https://github.com/tenphi)! - Generated `llms.txt` files follow the default language's sidebar, with pages in sidebar order: a **Documentation** section for the top-level navigation items, and one section for each navigation tab with items. Each page is listed under the tab that pages show for it, so agents see the same structure as readers. Discoverable pages that the sidebar does not list, such as translations, follow under **Other pages**.

- [#210](https://github.com/tenphi/cookbook/pull/210) [`9f0a649`](https://github.com/tenphi/cookbook/commit/9f0a649602d19eb2ab87e751fd6a9c356b6a8c01) Thanks [@tenphi](https://github.com/tenphi)! - Add `createColorTheme(theme)` to `@tenphi/docs`, which returns a site's colors as one Glaze theme, and `configureTastyTheme(theme)` to `@tenphi/renderer`, which configures Tasty with a site's theme as a Cookbook build does. Agent tools use them to read a site's theme. `declareComponentTokensForTools()` in `@tenphi/renderer` tells Tasty's `tasty:styles` tool about the color and token names that Cookbook's components define on their own roots, such as `#callout-text`, so the tool does not report them as undefined; builds never call it. Update Tasty to 3.19.2, whose `tasty:styles` tool resolves `--setup` modules from the current folder and warns about color and token names the theme does not define, and Glaze to 3.2.0, whose `glaze:inspect` tool takes a module inside an installed package.

### Patch Changes

- [#210](https://github.com/tenphi/cookbook/pull/210) [`9f0a649`](https://github.com/tenphi/cookbook/commit/9f0a649602d19eb2ab87e751fd6a9c356b6a8c01) Thanks [@tenphi](https://github.com/tenphi)! - A navigation tab whose items are all drafts, or empty, no longer shifts the sidebar of every tab after it: each tab's pages show that tab's sidebar again.

- [#212](https://github.com/tenphi/cookbook/pull/212) [`0957f7e`](https://github.com/tenphi/cookbook/commit/0957f7e6d218a75bf2a60f0145891486d94b4cae) Thanks [@tenphi](https://github.com/tenphi)! - Use Tasty ESLint 1.21.2 so Cookbook lint presets support TypeScript 7 and the optional Oxc parser fallback.

- Updated dependencies [[`9f0a649`](https://github.com/tenphi/cookbook/commit/9f0a649602d19eb2ab87e751fd6a9c356b6a8c01)]:
  - @tenphi/docs@0.34.0

## 0.33.2

### Patch Changes

- [#208](https://github.com/tenphi/cookbook/pull/208) [`444666e`](https://github.com/tenphi/cookbook/commit/444666ede6794e99aecefd1ff7604686e5109557) Thanks [@tenphi](https://github.com/tenphi)! - Update the bundled Tasty ESLint plugin to 1.20.0 for configurable protected inner-style allowances and correct line-height shorthand checks in extension layers.

- [#203](https://github.com/tenphi/cookbook/pull/203) [`68305bf`](https://github.com/tenphi/cookbook/commit/68305bf153e57250e97edb30eadd0271842d6085) Thanks [@tenphi](https://github.com/tenphi)! - Use the official Tasty ESLint plugin 1.18.0 in published lint configurations. It adds an opt-in wrappers-only mode for protected-restyle checks while preserving the default checks.

- [#207](https://github.com/tenphi/cookbook/pull/207) [`cefaf4c`](https://github.com/tenphi/cookbook/commit/cefaf4c4602d4ed20f3eeef828dea9e2f005dc32) Thanks [@tenphi](https://github.com/tenphi)! - Make borders quieter and refresh the page footer controls. The `border` and `border-strong` roles now take about one eighth (a `0.12` factor) of the brand saturation instead of one fifth, so with a vivid brand they stay close to the soft text color instead of reading as tinted lines. The page actions share the pagination cards' fill, gain copy and download icons, and give clearer hover and pressed feedback. The copy control is now labeled **Copy as Markdown** and briefly shows a check after a successful copy. Pagination hover strengthens the card border, and the **Edit page** link gains a pencil icon, a rounded focus ring, and a stronger resting color than the surrounding metadata. New customizable sub-elements: `PageActions.Active`, `PageActions.Icon`, `PageActions.CopyIcon`, `PageActions.DownloadIcon`, and `Footer.MetaLinkIcon`.

- [#209](https://github.com/tenphi/cookbook/pull/209) [`c2bb170`](https://github.com/tenphi/cookbook/commit/c2bb170fbc081733e8d18ef911d21c298dc1be91) Thanks [@tenphi](https://github.com/tenphi)! - Upgrade the bundled Tasty lint plugin to check raw colors in native SVG color attributes and explain theme-aware alternatives.

- [#205](https://github.com/tenphi/cookbook/pull/205) [`8221028`](https://github.com/tenphi/cookbook/commit/8221028de8300b1174f48fedcb917f0f7ee87034) Thanks [@tenphi](https://github.com/tenphi)! - Use Tasty 3.18.0 for documentation styling, including state aliases that reference other aliases.

- Updated dependencies [[`cefaf4c`](https://github.com/tenphi/cookbook/commit/cefaf4c4602d4ed20f3eeef828dea9e2f005dc32), [`8221028`](https://github.com/tenphi/cookbook/commit/8221028de8300b1174f48fedcb917f0f7ee87034)]:
  - @tenphi/docs@0.33.2

## 0.33.1

### Patch Changes

- [#200](https://github.com/tenphi/cookbook/pull/200) [`5dc7a6f`](https://github.com/tenphi/cookbook/commit/5dc7a6f9cd43918556ef0723dc03470742c1ab6f) Thanks [@tenphi](https://github.com/tenphi)! - Upgrade Glaze to 3.0.1 so theme shadows and glows do not report an unreachable
  step merely because high contrast or a numeric contrast level moved their
  surface. Resolved colors and generated exports are unchanged.

- [#202](https://github.com/tenphi/cookbook/pull/202) [`206bc11`](https://github.com/tenphi/cookbook/commit/206bc1125130eb58310bb0ef41f480158222f122) Thanks [@tenphi](https://github.com/tenphi)! - Use the official Tasty ESLint plugin 1.17.1 for code validation and published lint configurations. It avoids false runtime-mutation warnings for style objects constructed once at module load, while retaining checks inside functions and instance fields.

- Updated dependencies [[`5dc7a6f`](https://github.com/tenphi/cookbook/commit/5dc7a6f9cd43918556ef0723dc03470742c1ab6f)]:
  - @tenphi/docs@0.33.1

## 0.33.0

### Minor Changes

- [#198](https://github.com/tenphi/cookbook/pull/198) [`25b3158`](https://github.com/tenphi/cookbook/commit/25b315862651d376fd7319612862a7e9fe2ad540) Thanks [@tenphi](https://github.com/tenphi)! - Upgrade Glaze to 3.0.0. Shadows now step an exact number of tones: the built-in `shadow` role steps 8 tones in light and dark and is transparent in high contrast. In the default contrast mode, light shadows look as before and dark ones are noticeably stronger, since 2.x stepped only about 3 tones on a dark page. `theme.glaze.shadowTuning` and a shadow role's own `tuning` take Glaze 3's `objectInfluence`, `tint`, `reach`, and `hueBleed` instead of the removed 2.x fields, and palette roles accept `glow` declarations.

### Patch Changes

- Updated dependencies [[`25b3158`](https://github.com/tenphi/cookbook/commit/25b315862651d376fd7319612862a7e9fe2ad540)]:
  - @tenphi/docs@0.33.0

## 0.32.1

### Patch Changes

- [#196](https://github.com/tenphi/cookbook/pull/196) [`d3710c5`](https://github.com/tenphi/cookbook/commit/d3710c5bfeab2a68a3973e795fc81f38cdae51af) Thanks [@tenphi](https://github.com/tenphi)! - Use the official Tasty ESLint plugin 1.17.0 for code validation and published lint configurations. It adds static-only style-prop checking and diagnoses invalid Tasty syntax in native style values.

- Updated dependencies []:
  - @tenphi/docs@0.32.1

## 0.32.0

### Minor Changes

- [#194](https://github.com/tenphi/cookbook/pull/194) [`50cbc33`](https://github.com/tenphi/cookbook/commit/50cbc331aac6186eca3c94d2c85bb3072e6ddde4) Thanks [@tenphi](https://github.com/tenphi)! - Add `CardGrid`, which lays out `Card` elements in one column on narrow screens and two equal-height columns from 40rem, separated only by the grid gap instead of Markdown block spacing. Customize it with `theme.styles.CardGrid`, including its `Card` sub-element.

### Patch Changes

- [#194](https://github.com/tenphi/cookbook/pull/194) [`50cbc33`](https://github.com/tenphi/cookbook/commit/50cbc331aac6186eca3c94d2c85bb3072e6ddde4) Thanks [@tenphi](https://github.com/tenphi)! - Keep prose block spacing out of tab, code group, code block, and card anatomy. Tab panels now sit directly under the tab list, panel content starts at the panel padding, code group captions keep their own gap to the code, copy buttons stay in the top-right corner regardless of stylesheet order, and card descriptions follow the title by the card gap, staying at the top when a grid stretches the card. New customizable sub-elements: `Tabs.Tab`, `Tab.Body`, `CodeGroup.MarkdownCodeBlock`, and `Card.Body`.

- Updated dependencies [[`50cbc33`](https://github.com/tenphi/cookbook/commit/50cbc331aac6186eca3c94d2c85bb3072e6ddde4)]:
  - @tenphi/docs@0.32.0

## 0.31.4

### Patch Changes

- [#192](https://github.com/tenphi/cookbook/pull/192) [`a698508`](https://github.com/tenphi/cookbook/commit/a698508e38c4209c823dc3cba1e01d6b018a76f5) Thanks [@tenphi](https://github.com/tenphi)! - Use the official Tasty ESLint plugin 1.16.0 for code validation and published lint configurations. It adds the opt-in replaceable pixel mode and stops suggesting spacing units for type sizes.

- Updated dependencies []:
  - @tenphi/docs@0.31.4

## 0.31.3

### Patch Changes

- [#189](https://github.com/tenphi/cookbook/pull/189) [`895936a`](https://github.com/tenphi/cookbook/commit/895936a2776355bfe433a59d747a6b3077c31084) Thanks [@tenphi](https://github.com/tenphi)! - Upgrade Tasty to 3.17.0 and the Tasty ESLint plugin to 1.15.0, including the two-color fill migration diagnostics and fixes.

- Updated dependencies [[`895936a`](https://github.com/tenphi/cookbook/commit/895936a2776355bfe433a59d747a6b3077c31084)]:
  - @tenphi/docs@0.31.3

## 0.31.2

### Patch Changes

- [#187](https://github.com/tenphi/cookbook/pull/187) [`e8e391f`](https://github.com/tenphi/cookbook/commit/e8e391fc37ae45b640c863770ce963d602356b83) Thanks [@tenphi](https://github.com/tenphi)! - Upgrade Glaze to 2.0.2 for theme generation and packaged upstream documentation.

- Updated dependencies [[`e8e391f`](https://github.com/tenphi/cookbook/commit/e8e391fc37ae45b640c863770ce963d602356b83)]:
  - @tenphi/docs@0.31.2

## 0.31.1

### Patch Changes

- [#184](https://github.com/tenphi/cookbook/pull/184) [`ff84d1f`](https://github.com/tenphi/cookbook/commit/ff84d1f165288684cbbeb7ad247bdd8b0535e3d8) Thanks [@tenphi](https://github.com/tenphi)! - Update Tasty to 3.16.0 and the renderer’s Tasty lint tooling to 1.14.0.

- Updated dependencies [[`ff84d1f`](https://github.com/tenphi/cookbook/commit/ff84d1f165288684cbbeb7ad247bdd8b0535e3d8)]:
  - @tenphi/docs@0.31.1

## 0.31.0

### Minor Changes

- [#182](https://github.com/tenphi/cookbook/pull/182) [`80f1821`](https://github.com/tenphi/cookbook/commit/80f18210bfd6c40caccaeb58d09461adf05c1316) Thanks [@tenphi](https://github.com/tenphi)! - Use the `cookbook-*` prefix for all Cookbook-owned custom elements. Rename `cb-popover` to `cookbook-popover`, `cb-dialog` to `cookbook-dialog`, and the `site-search` wrapper to `cookbook-search`, updating registrations, typed tag maps, markup, styling, initialization, and client navigation together.

  Custom components or scripts that use the previous tags must update their selectors and element references. Component customization names, part markers, CSS classes, DOM IDs, and stored preferences retain their existing names. See the custom-element naming migration guide.

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.31.0

## 0.30.2

### Patch Changes

- [#180](https://github.com/tenphi/cookbook/pull/180) [`a406b29`](https://github.com/tenphi/cookbook/commit/a406b297cd538db788d7cd593f34cde90b31e4ec) Thanks [@tenphi](https://github.com/tenphi)! - Keep the mobile navigation header and footer visible around an independently scrolling navigation tree, separated by borders. Use the shared Select popover for section navigation, matching language and version controls while retaining existing style customization names.

  Reduce mobile footer padding and distinguish selector headings from selectable options with smaller, uppercase labels. Customize their typography through `theme.presets["control-label"]`.

  Honor UniAria's entering state so the section selector fades in as well as out, while respecting reduced motion.

- Updated dependencies [[`a406b29`](https://github.com/tenphi/cookbook/commit/a406b297cd538db788d7cd593f34cde90b31e4ec)]:
  - @tenphi/docs@0.30.2

## 0.30.1

### Patch Changes

- [#179](https://github.com/tenphi/cookbook/pull/179) [`b82025b`](https://github.com/tenphi/cookbook/commit/b82025b364fcdf2bbd4e893bb6728c222fb05b09) Thanks [@tenphi](https://github.com/tenphi)! - The mobile navigation drawer no longer moves focus back to its close button when focus has already moved elsewhere in the drawer. The browser focuses the close button as the drawer opens and fires the drawer's `toggle` event later; refocusing it then could take focus from a control the user had just reached, so the next Enter closed the drawer.

- [#176](https://github.com/tenphi/cookbook/pull/176) [`2a9b382`](https://github.com/tenphi/cookbook/commit/2a9b382095c7706b7bb1770f3b2219d2ab08715f) Thanks [@tenphi](https://github.com/tenphi)! - Add UniAria (`@uniaria/core` and `@uniaria/elements` 0.3.0) as the renderer's behavior layer for overlays and tabs, and a `client/elements` module that registers its popover and dialog behaviors as `cb-popover` and `cb-dialog`. No page loads the module yet, so rendered sites and their JavaScript are unchanged.

- Updated dependencies []:
  - @tenphi/docs@0.30.1

## 0.30.0

### Minor Changes

- [#172](https://github.com/tenphi/cookbook/pull/172) [`010c02a`](https://github.com/tenphi/cookbook/commit/010c02a45430d7717bbeef52eb02162e442722af) Thanks [@tenphi](https://github.com/tenphi)! - GitHub alerts (`MarkdownAlert`) now use the status palette roles that `Callout` uses: `info` for notes, `success` for tips, `warning` for cautions, and `danger` for danger, instead of the `blue`, `green`, and `red` hues. Default colors are unchanged; a customized `theme.palette.info`, `success`, or `danger` now restyles alerts as well as Callouts.

  `@tenphi/cookbook` re-exports `resolveDocsTheme` and the `ResolvedDocsTheme` type, so a site can inspect its theme's contrast checks without depending on `@tenphi/renderer` directly.

### Patch Changes

- [#172](https://github.com/tenphi/cookbook/pull/172) [`010c02a`](https://github.com/tenphi/cookbook/commit/010c02a45430d7717bbeef52eb02162e442722af) Thanks [@tenphi](https://github.com/tenphi)! - Review and correct the packaged documentation. The configuration reference now follows the configuration's top-level keys and documents every page frontmatter field, the table of contents defaults, source-level navigation, and how package sources choose pages. The CLI reference lists the generated project scripts, the exact `validate` steps, creator defaults, Yarn setup, and every diagnostic code. The upgrade guide is ordered by release, including the 0.21–0.29 changes. Logo setup moves to the theme guide, and the custom components guide documents `createValidationConfig()`. Examples cover content layouts, languages, and previews; theme recipes cover branding, component styles, fonts, and shared themes.

  Corrected facts include the APCA floors for accent text and filled controls, border saturation, the overlay's Glaze mode, GitHub alert sub-elements and colors, breadcrumb thresholds, badge palette role names, the state alias count, and component override path resolution. Package READMEs now link to the published documentation and list the complete styling and lint exports.

- [#174](https://github.com/tenphi/cookbook/pull/174) [`015aca8`](https://github.com/tenphi/cookbook/commit/015aca8bf32eedf775b35420b4776c04d0c788af) Thanks [@tenphi](https://github.com/tenphi)! - Reserve enough desktop content padding for heading copy-link buttons and their focus rings, preventing the sidebar or viewport edge from clipping them.

- [#175](https://github.com/tenphi/cookbook/pull/175) [`2ab65d3`](https://github.com/tenphi/cookbook/commit/2ab65d397de9402f5d258ff83109d555c39b56c2) Thanks [@tenphi](https://github.com/tenphi)! - Upgrade Tasty from 3.11.2 to 3.14.0 and the Tasty ESLint plugin from 1.8.0 to 1.12.0. Tasty now emits working `transition: none` declarations for reduced motion, composes color opacity suffixes with `color-mix()`, and omits disabled spacing and size declarations. See the migration guide for custom translucent colors, numeric alpha tokens, and styles that relied on `false` emitting defaults.

  Use the plugin's built-in `mergeStyles` argument validation instead of a custom registration, so base styles require defaults while later arguments remain partial overrides. Remove an obsolete lint suppression for a value fixed during module evaluation.

- Updated dependencies [[`010c02a`](https://github.com/tenphi/cookbook/commit/010c02a45430d7717bbeef52eb02162e442722af), [`2ab65d3`](https://github.com/tenphi/cookbook/commit/2ab65d397de9402f5d258ff83109d555c39b56c2)]:
  - @tenphi/docs@0.30.0

## 0.29.0

### Minor Changes

- [#169](https://github.com/tenphi/cookbook/pull/169) [`8a7dc97`](https://github.com/tenphi/cookbook/commit/8a7dc9762874de35ef99341d62fcd206b1334c79) Thanks [@tenphi](https://github.com/tenphi)! - Update Tasty to 3.11.1 and the Tasty ESLint plugin to 1.7.2. Built-in styles now follow Tasty's style guidelines. They use spacing, radius, and border units instead of token arithmetic and `hide` instead of `display: none`. Transitions use semantic names that honor per-property duration tokens, and every state map has a default state. The renderer no longer needs file-wide lint exemptions. Tasty now emits each configured `@property` once, so spacing tokens keep their `inherits: false` registration.

  Code blocks, steps, the search button, the skip link, and the mobile header-link panel use logical spacing and positions, so they mirror correctly in right-to-left locales. Table header cells round their top corners without depending on direction. Card's `fill`, `shadow`, and `translate` overrides now also apply to linked cards, whose hover and pressed states live in Card's own state maps.

  Remove the `clear` palette role: Tasty now compiles `#clear` to `transparent`, so a customized `theme.palette.clear` no longer has any effect. See the migration guide for overrides that now use logical properties or `hide`.

### Patch Changes

- [#171](https://github.com/tenphi/cookbook/pull/171) [`940f785`](https://github.com/tenphi/cookbook/commit/940f785b34b2631e850f3cbfcba713282bc53048) Thanks [@tenphi](https://github.com/tenphi)! - Truncate desktop header links and the search button label with an ellipsis when the header runs out of room, instead of letting the search label overflow its button. `HeaderLinks.DesktopLink` now renders each link as a vertically centered block so its text can truncate.

- [#171](https://github.com/tenphi/cookbook/pull/171) [`940f785`](https://github.com/tenphi/cookbook/commit/940f785b34b2631e850f3cbfcba713282bc53048) Thanks [@tenphi](https://github.com/tenphi)! - Update Tasty to 3.11.2 and the Tasty ESLint plugin to 1.8.0. On a sub-element whose selector ends in a pseudo-element, `@own(...)` now describes the pseudo-element itself. Tasty ignores modifier, attribute, class, and tree-position states there with a warning instead of emitting selectors that never match. The `@tenphi/cookbook/eslint-plugin` presets accept every standard pseudo-class, such as `:popover-open` and `:dir(rtl)`, and no longer report conditions on the element a pseudo-element belongs to. The new `tasty/no-ignored-pseudo-element-state` rule reports ignored states as errors. Built-in styles drop the lint exceptions these limitations required.

- Updated dependencies [[`8a7dc97`](https://github.com/tenphi/cookbook/commit/8a7dc9762874de35ef99341d62fcd206b1334c79), [`940f785`](https://github.com/tenphi/cookbook/commit/940f785b34b2631e850f3cbfcba713282bc53048)]:
  - @tenphi/docs@0.29.0

## 0.28.0

### Minor Changes

- [#167](https://github.com/tenphi/cookbook/pull/167) [`6019743`](https://github.com/tenphi/cookbook/commit/601974300bff2a73904dc6fd1e9087f65e22c53a) Thanks [@tenphi](https://github.com/tenphi)! - `Preview` frames that run scripts now fit their content. The frame grows and
  shrinks as the demo's content, the page width, or its fonts change, from its
  minimum height (`10rem`, or the `height` prop) up to the browser window's
  height; taller content scrolls inside the frame, as before. The frame keeps its
  opaque origin: a small script in the preview document reports the content's
  height to the page with `postMessage`. Overlays such as a listbox, a popover,
  or a modal dialog aren't measured, so a new `buffer` prop adds room below the
  content, such as `15rem` for a select's list, and that room follows the content
  as the page width changes. `buffer` takes a CSS length like `height`; any other
  value fails the build. Previews without scripts keep their `10rem` frame and
  ignore `buffer`.

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.28.0

## 0.27.0

### Minor Changes

- [#165](https://github.com/tenphi/cookbook/pull/165) [`4647fe2`](https://github.com/tenphi/cookbook/commit/4647fe23e20fd699f40f5da58eeb7fcbbe4e5cb8) Thanks [@tenphi](https://github.com/tenphi)! - Add a `height` prop to `Preview` for demos that need more room, such as a
  listbox, a popover, or a modal dialog. It sets the frame's minimum height to a
  CSS length, such as `18rem`, in place of the default `10rem`; any other value
  fails the build. Forms in previews can now be submitted: the frame's sandbox
  includes `allow-forms`, so a `submit` listener can call `event.preventDefault()`
  and show the form's data. The frame keeps its opaque origin, and a submission
  can navigate only the frame, never the documentation page.

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.27.0

## 0.26.0

### Minor Changes

- [#163](https://github.com/tenphi/cookbook/pull/163) [`42dedd7`](https://github.com/tenphi/cookbook/commit/42dedd772adc44a96f8429c6e7c740db5c8f3107) Thanks [@tenphi](https://github.com/tenphi)! - Add a `scripts` prop to `Preview` for demos that run your own library code.
  List files from the site's public directory, such as `["/demo/button.js"]`;
  Cookbook inlines them as classic scripts, in order, before `javascript`, so the
  preview stays in its opaque-origin sandbox and also works in `astro dev`,
  `astro preview`, and offline, where a `<script src>` request from the frame
  fails. View source shows each file as a `<script src>` tag, and a missing path
  or one outside the public directory fails the build. Authored `javascript` that
  contains `</script>` no longer ends the preview's script early.

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.26.0

## 0.25.4

### Patch Changes

- [#162](https://github.com/tenphi/cookbook/pull/162) [`bf5b10a`](https://github.com/tenphi/cookbook/commit/bf5b10a49e3afb55efa63258258755f12143ade0) Thanks [@tenphi](https://github.com/tenphi)! - Store the reader's color scheme and contrast in one `cookbook-appearance` object,
  `{ theme, contrast }`, and document it as a stable contract. Another app on the
  same origin, such as a product site that serves the docs under `/docs/`, can now
  share the preference. A scheme saved under the previous `cookbook-theme` key is
  still read and moves into the object on the next change.

- [#160](https://github.com/tenphi/cookbook/pull/160) [`07c308c`](https://github.com/tenphi/cookbook/commit/07c308c1ad52043bfaeec348554552e5afdb7eb4) Thanks [@tenphi](https://github.com/tenphi)! - Polish focus and pagination styles:

  - Keyboard-focused sidebar links draw their focus ring above the next item.
  - The main content no longer shows a focus ring after a click followed by
    keyboard scrolling. It remains the skip-link and page-swap focus target.
  - Previous/Next pagination links show their border at rest again.

- Updated dependencies []:
  - @tenphi/docs@0.25.4

## 0.25.3

### Patch Changes

- [#158](https://github.com/tenphi/cookbook/pull/158) [`7778fc9`](https://github.com/tenphi/cookbook/commit/7778fc9c564401ae6554466e04dfa97805184c85) Thanks [@tenphi](https://github.com/tenphi)! - Restore the gap above top-level sidebar sections. `Sidebar.TopLevelSpacing`
  no longer applies to sections, so `Sidebar.GroupSpacing` sets their spacing
  regardless of stylesheet order.
- Updated dependencies []:
  - @tenphi/docs@0.25.3

## 0.25.2

### Patch Changes

- [#155](https://github.com/tenphi/cookbook/pull/155) [`b5cc407`](https://github.com/tenphi/cookbook/commit/b5cc40780d9614d573c2aaf1f3c4698b6265768e) Thanks [@tenphi](https://github.com/tenphi)! - Stop client navigation from logging `Uncaught (in promise) AbortError:
Transition was skipped` on every page swap. Cookbook skips the browser's view
  transition for instant swaps, and the rejected `ready` promise is now handled.
  Navigation behavior is unchanged.
- Updated dependencies []:
  - @tenphi/docs@0.25.2

## 0.25.1

### Patch Changes

- [#153](https://github.com/tenphi/cookbook/pull/153) [`c3448e8`](https://github.com/tenphi/cookbook/commit/c3448e866b5fafb84608e6220fd03bf0623be570) Thanks [@tenphi](https://github.com/tenphi)! - Follow Astro's `trailingSlash` and `build.format` for page URLs. Sites built
  with `build.format: "file"` now resolve every page instead of rendering an
  untitled `noindex` fallback, and `check-build` accepts `guide.html` output.
  Internal links, alias redirects, language and version switchers, search
  results, canonicals, and `llms.txt` now share one URL format. With the default
  directory output, internal links end with a slash (`/guide/`) to match their
  canonicals and avoid a host redirect on every navigation.

- [#153](https://github.com/tenphi/cookbook/pull/153) [`c3448e8`](https://github.com/tenphi/cookbook/commit/c3448e866b5fafb84608e6220fd03bf0623be570) Thanks [@tenphi](https://github.com/tenphi)! - Support GFM table column alignment. Astro's default Markdown processor emits
  `style="text-align: …"` for aligned columns, which failed the Tasty-only output
  check. Aligned cells now receive a `data-align` modifier styled by
  `MarkdownTable.Cell`, under both Markdown processors.
- Updated dependencies [[`c3448e8`](https://github.com/tenphi/cookbook/commit/c3448e866b5fafb84608e6220fd03bf0623be570)]:
  - @tenphi/docs@0.25.1

## 0.25.0

### Minor Changes

- [#151](https://github.com/tenphi/cookbook/pull/151) [`cd06973`](https://github.com/tenphi/cookbook/commit/cd0697360131f35e77f4472c7307d073776d9f41) Thanks [@tenphi](https://github.com/tenphi)! - Enable Astro's built-in hover/focus page prefetching by default. Brief pointer
  crossings do not prefetch pages, and data-saving or slow connections fall back
  to tap intent. Preserve explicit Astro prefetch settings, including disabling
  prefetching with `prefetch: false`. Notify the initial page-load lifecycle when
  the router is still lazy so prefetching also works after the first client
  navigation, and retain keyboard-focus prefetching when the document body is
  replaced.

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.25.0

## 0.24.0

### Minor Changes

- [#149](https://github.com/tenphi/cookbook/pull/149) [`fefabb1`](https://github.com/tenphi/cookbook/commit/fefabb15c2c00e0be78cf4b57541dae4ea733223) Thanks [@tenphi](https://github.com/tenphi)! - Add client navigation over static documentation pages with preserved appearance,
  sidebar state and scroll, and localized search queries. Load the router on link
  hover, focus, or click to keep the initial page lightweight. Reset article scroll on
  page changes while retaining fragment navigation. Apply saved appearance before
  the first paint, including when Head or Header is replaced. Custom client scripts
  can initialize on `astro:page-load` or use custom-element lifecycle callbacks.

### Patch Changes

- Updated dependencies [[`fefabb1`](https://github.com/tenphi/cookbook/commit/fefabb15c2c00e0be78cf4b57541dae4ea733223)]:
  - @tenphi/docs@0.24.0

## 0.23.0

### Minor Changes

- [#147](https://github.com/tenphi/cookbook/pull/147) [`66fd40a`](https://github.com/tenphi/cookbook/commit/66fd40a14b99a870c55b8dcfb30061dfccb42c56) Thanks [@tenphi](https://github.com/tenphi)! - Use Tasty element identities for owned anatomy and modifiers for state, while preserving stable root classes and Logo’s root class prop. Simplify Markdown conditions and move diff/copy state to its owning code-block wrapper. Keep hero buttons and pagination links stationary on hover, preserve customized pagination borders, and give minimal actions outline geometry with a transparent border.

  Variant and syntax category overrides express conditions in property state maps. See the migration guide for sub-element/modifier replacements and shared prose states.

  Unify responsive aliases as `@sm`, `@md`, and `@lg`, matching wider viewports; use negation for narrower layouts. Preserve the existing thresholds. Use native `:is(:popover-open)` for popovers and direct media conditions for component-specific thresholds. Remove the unused shell and medium-layout aliases; the migration guide covers renamed and removed aliases, including custom breakpoint definitions.

  Upgrade the shared Tasty dependency to 3.9.10, preserving environment checks in production consumers.

### Patch Changes

- Updated dependencies [[`66fd40a`](https://github.com/tenphi/cookbook/commit/66fd40a14b99a870c55b8dcfb30061dfccb42c56)]:
  - @tenphi/docs@0.23.0

## 0.22.1

### Patch Changes

- [#145](https://github.com/tenphi/cookbook/pull/145) [`ec93d99`](https://github.com/tenphi/cookbook/commit/ec93d997017431280a42de457ba6765ed301bb36) Thanks [@tenphi](https://github.com/tenphi)! - Keep content centered across the narrow-layout breakpoint and reduce horizontal padding to its minimum before shrinking the content width.

- Updated dependencies []:
  - @tenphi/docs@0.22.1

## 0.22.0

### Minor Changes

- [#143](https://github.com/tenphi/cookbook/pull/143) [`a211d15`](https://github.com/tenphi/cookbook/commit/a211d15ccb61442e58459205637a1ad3eb8e1c33) Thanks [@tenphi](https://github.com/tenphi)! - Support plain-text sidebar badges on navigation links, groups, and page
  frontmatter. Badges use the brand-derived accent palette by default and can be
  customized through `theme.styles.Sidebar.Badge`.

### Patch Changes

- [#143](https://github.com/tenphi/cookbook/pull/143) [`a211d15`](https://github.com/tenphi/cookbook/commit/a211d15ccb61442e58459205637a1ad3eb8e1c33) Thanks [@tenphi](https://github.com/tenphi)! - Update Tasty to 3.9.9, the Tasty ESLint plugin to 1.6.0, and Glaze to 2.0.1.
  Use component-owned tokens and shared focus tokens for lengths checked by the
  updated plugin, and express fully rounded shapes with Tasty's `round` radius.
- Updated dependencies [[`a211d15`](https://github.com/tenphi/cookbook/commit/a211d15ccb61442e58459205637a1ad3eb8e1c33), [`a211d15`](https://github.com/tenphi/cookbook/commit/a211d15ccb61442e58459205637a1ad3eb8e1c33)]:
  - @tenphi/docs@0.22.0

## 0.21.4

### Patch Changes

- [#140](https://github.com/tenphi/cookbook/pull/140) [`1f3adf7`](https://github.com/tenphi/cookbook/commit/1f3adf726238be1fc4ec2cc0b08ea769d563748e) Thanks [@tenphi](https://github.com/tenphi)! - Keep the last successful content graph when a refresh fails validation. Share
  translation catalog ownership and language fallback logic while preserving existing
  message keys, defaults and overrides, and document all supported control keys.
- Updated dependencies []:
  - @tenphi/docs@0.21.4

## 0.21.3

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.21.3

## 0.21.2

### Patch Changes

- [#135](https://github.com/tenphi/cookbook/pull/135) [`00f14de`](https://github.com/tenphi/cookbook/commit/00f14de30338ccd77f64df6c67f6142731fcfdbb) Thanks [@tenphi](https://github.com/tenphi)! - Move built-in styles into component-owned modules and initialize document foundations from the page shell, so replacing Header preserves fonts and unrelated styling. Keep named theme customization on actual component parts, and collect CodeGroup's generated-content styles independently.

  Use shared appearance states for scheme-dependent component styling, including automatic hero and logo selection with explicit theme choices taking precedence over system preferences.

  Upgrade Tasty to 3.9.6 and its ESLint plugin to 1.5.1.

  Enable shorthand-property diagnostics for component-owned styles and register renderer-local style helpers so global bridges receive the same validation. Use registered warning palette roles for Markdown warning alerts.

  Support named component inheritance through extendComponent(name, base, options), preserving inherited props and compound parts. Export a configurable Button foundation shared by search, mobile-menu, and consumer buttons.

  Unify built-in and consumer component creation and theme customization with defineComponent, removing the separate customizeComponent wrapper.

  Require zero ESLint warnings locally and in the CI and release gates. Migrate native properties to Tasty shorthands and specialized typography presets while preserving the cascade; document narrow exceptions for shared style composition and build-only SVG encoding.

  Enable selector-state warnings and move supported attribute and pseudo-class conditions into property state maps. Give copy controls and popover panels explicit Tasty identities so partial anatomy overrides remain scoped. Preserve prose spacing and conditional omissions, with narrow documented exceptions for unsupported pseudo-element conditions and empty legacy customization hooks.

  Use built-in data-element identities for owned Header, Footer, and logo anatomy, and remove data-tasty-anatomy markers. Model heading levels as root states. Consume paired spacing tokens through blockMargin/blockPadding so single-edge state changes preserve the other edge without native longhand exceptions.

  Use Tasty ESLint plugin 1.5.1, which recommends mergeStyles for shallow style composition, and fix its containing-element diagnostics by moving root variants into property state maps. Use element-name selector shorthand, update the public anatomy reference, and verify both new rules in packed ESLint and Oxlint consumers.

- Updated dependencies [[`00f14de`](https://github.com/tenphi/cookbook/commit/00f14de30338ccd77f64df6c67f6142731fcfdbb)]:
  - @tenphi/docs@0.21.2

## 0.21.1

### Patch Changes

- [#133](https://github.com/tenphi/cookbook/pull/133) [`6c43a1f`](https://github.com/tenphi/cookbook/commit/6c43a1f9d20be4dfc05f1e3ef09c6b5b54ceb24e) Thanks [@tenphi](https://github.com/tenphi)! - Use the stronger semantic surface color for inline code so its background is
  easier to distinguish from the page in light, dark, and high-contrast appearances.
  Use the secondary reading text color to soften the inline-code foreground.
- Updated dependencies []:
  - @tenphi/docs@0.21.1

## 0.21.0

### Minor Changes

- [#130](https://github.com/tenphi/cookbook/pull/130) [`299fa57`](https://github.com/tenphi/cookbook/commit/299fa572c5e12a336306b21813c922316050cbd2) Thanks [@tenphi](https://github.com/tenphi)! - Remove legacy theme compatibility paths. Palette configuration, dependencies,
  and resolved color properties now use canonical lowercase Glaze names such as
  `text-soft` and `accent-text`. Configure design tokens with Tasty `$name` keys;
  the old `--name` keys now report a validation error. Custom style overrides must
  be consumed through `defineComponent()` or `resolveComponentStyles()` instead of
  the automatic `data-tasty-anatomy` bridge. See the upgrade guide for migration.

### Patch Changes

- [#132](https://github.com/tenphi/cookbook/pull/132) [`338a8f5`](https://github.com/tenphi/cookbook/commit/338a8f56c4051bb9988fea9737b3de1df0ec5aaa) Thanks [@tenphi](https://github.com/tenphi)! - Set the mobile viewport to the device width with an initial scale of one while
  preserving browser zoom. Render the search field with the page so the first
  opening focuses immediately, keep search results lazy, and wait for the search
  dialog's fade-out before closing. Publish the search field and engine control
  style anatomy for theme customization. Remove the search backdrop's dimming,
  blur, and transition on mobile, where the dialog fills the screen.
- Updated dependencies [[`338a8f5`](https://github.com/tenphi/cookbook/commit/338a8f56c4051bb9988fea9737b3de1df0ec5aaa), [`299fa57`](https://github.com/tenphi/cookbook/commit/299fa572c5e12a336306b21813c922316050cbd2)]:
  - @tenphi/docs@0.21.0

## 0.20.5

### Patch Changes

- [#128](https://github.com/tenphi/cookbook/pull/128) [`367bed1`](https://github.com/tenphi/cookbook/commit/367bed14194acfbf724bca500eb93af8f6bca793) Thanks [@tenphi](https://github.com/tenphi)! - Showcase Spanish, Russian, Japanese, and Simplified Chinese on the Cookbook home and Getting Started pages. Keep untranslated guides reachable through English fallback links and localize the header navigation. Render the language and version selectors with a shared, configurable, server-rendered popover, including a mobile sidebar placement for language. Align their transitions with the Appearance and links menus and refine the globe icon.

- Updated dependencies [[`367bed1`](https://github.com/tenphi/cookbook/commit/367bed14194acfbf724bca500eb93af8f6bca793)]:
  - @tenphi/docs@0.20.5

## 0.20.4

### Patch Changes

- [#125](https://github.com/tenphi/cookbook/pull/125) [`c032992`](https://github.com/tenphi/cookbook/commit/c032992d34027ae05949be9e9a173b88c4241e04) Thanks [@tenphi](https://github.com/tenphi)! - Polish the header, sidebar, and search dialog. Keep search controls visible while results scroll, show localized result counts, and prevent Pagefind from adding inline input styles.

- Updated dependencies [[`c032992`](https://github.com/tenphi/cookbook/commit/c032992d34027ae05949be9e9a173b88c4241e04)]:
  - @tenphi/docs@0.20.4

## 0.20.3

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.20.3

## 0.20.2

### Patch Changes

- Increase the horizontal padding of desktop header text links while keeping icon-only controls unchanged.

- Updated dependencies []:
  - @tenphi/docs@0.20.2

## 0.20.1

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.20.1

## 0.20.0

### Minor Changes

- [#118](https://github.com/tenphi/cookbook/pull/118) [`17821f8`](https://github.com/tenphi/cookbook/commit/17821f8b17f5175c0b98d39862bf2c5250133533) Thanks [@tenphi](https://github.com/tenphi)! - Generate a themed social preview image for documentation sites without a configured `site.seo.image`, and use it for Open Graph and X cards while preserving site and page image overrides.

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.20.0

## 0.19.2

### Patch Changes

- [#116](https://github.com/tenphi/cookbook/pull/116) [`c0652bc`](https://github.com/tenphi/cookbook/commit/c0652bca6582fb5938c0eb539bb7494d78ff8793) Thanks [@tenphi](https://github.com/tenphi)! - Align heading copy-link icons with the heading text at responsive sizes and custom heading presets.

- Updated dependencies []:
  - @tenphi/docs@0.19.2

## 0.19.1

### Patch Changes

- [#114](https://github.com/tenphi/cookbook/pull/114) [`c0d02ef`](https://github.com/tenphi/cookbook/commit/c0d02ef721c6b5ad10ca71f00360f64ffee91753) Thanks [@tenphi](https://github.com/tenphi)! - Tint dark code surfaces with the configured brand hue and restore the active desktop table-of-contents link as readers scroll.

- Updated dependencies [[`c0d02ef`](https://github.com/tenphi/cookbook/commit/c0d02ef721c6b5ad10ca71f00360f64ffee91753)]:
  - @tenphi/docs@0.19.1

## 0.19.0

### Minor Changes

- [#112](https://github.com/tenphi/cookbook/pull/112) [`4fc3e3e`](https://github.com/tenphi/cookbook/commit/4fc3e3e8c1c6d95f41c47f0d4b22f835d4950894) Thanks [@tenphi](https://github.com/tenphi)! - Replace Starlight with Cookbook's own Astro renderer and publish it as `@tenphi/renderer`. Keep the documentation graph, navigation, search, Tasty and Glaze theme, and server-rendered component overrides. Render GitHub alert blockquotes directly in Markdown and MDX, and accept Astro Markdown plugins without Starlight plugin hooks.

  Direct renderer consumers must change `@tenphi/starlight` imports to `@tenphi/renderer`. Custom component overrides must use `Astro.locals.cookbookRoute`, and the renamed theme style surfaces are `Header` and `MarkdownAlert`. See the migration guide for plugin and style changes.

  Renderer-owned markup now uses Cookbook class names. Custom selectors that targeted the previous markup need updating; use named `theme.styles` surfaces where possible.

### Patch Changes

- Updated dependencies [[`4fc3e3e`](https://github.com/tenphi/cookbook/commit/4fc3e3e8c1c6d95f41c47f0d4b22f835d4950894)]:
  - @tenphi/docs@0.19.0

## 0.18.2

### Patch Changes

- [#109](https://github.com/tenphi/cookbook/pull/109) [`716f515`](https://github.com/tenphi/cookbook/commit/716f515c462ede40aa66b34be38a485cc1e519c2) Thanks [@tenphi](https://github.com/tenphi)! - Keep primary button and hero logo fills brand-colored in dark mode with fixed Glaze palette roles. Link Glaze and Tasty from their first mentions in the styling overview.
  Render Next first in the page navigation's source and keyboard order, with responsive placement in CSS and no client-side reordering.
  Give inactive sidebar items a slightly softer semantic color than the shared secondary text, while retaining stronger high-contrast colors and a palette override.
- Updated dependencies [[`716f515`](https://github.com/tenphi/cookbook/commit/716f515c462ede40aa66b34be38a485cc1e519c2)]:
  - @tenphi/docs@0.18.2

## 0.18.1

### Patch Changes

- [#106](https://github.com/tenphi/cookbook/pull/106) [`a0265b4`](https://github.com/tenphi/cookbook/commit/a0265b4763b21ef015866c85b631947f0a2a3c1f) Thanks [@tenphi](https://github.com/tenphi)! - Repair the clean npm creator path, validate generated theme types, allow custom components before the first Markdown page, and report unused custom style names. Make the style surface reference easier to navigate.

- [#108](https://github.com/tenphi/cookbook/pull/108) [`f10f85e`](https://github.com/tenphi/cookbook/commit/f10f85ebed69494d43b647ec13ec3125b4107aad) Thanks [@tenphi](https://github.com/tenphi)! - Explain how Cookbook combines Glaze palettes and Tasty design tokens, state maps, and direct style overrides in its static theme workflow.

- Updated dependencies [[`a0265b4`](https://github.com/tenphi/cookbook/commit/a0265b4763b21ef015866c85b631947f0a2a3c1f), [`f10f85e`](https://github.com/tenphi/cookbook/commit/f10f85ebed69494d43b647ec13ec3125b4107aad)]:
  - @tenphi/docs@0.18.1

## 0.18.0

### Minor Changes

- [#99](https://github.com/tenphi/cookbook/pull/99) [`d8678db`](https://github.com/tenphi/cookbook/commit/d8678db5a669731259178467cd1490e0a0e3d03a) Thanks [@tenphi](https://github.com/tenphi)! - Complete the developer workflow from setup and customization through publishing and maintenance.

  - Keep production drafts available by direct link while excluding them from navigation, search, sitemaps, and agent indexes. Correct locale navigation, real language fallbacks, translated controls, and locale-aware version links.
  - Expose the complete Glaze palette graph, custom color roles, adaptation settings, Tasty units and recipes, and every owned style surface with named sub-elements. Strengthen contrast diagnostics across light, dark, and high-contrast modes while retaining absolute body and heading tones.
  - Self-host and cache Google Fonts with preset-aware weights, variable ranges, and italics. Add one site logo configuration for headers and mobile navigation, a full-width mobile header divider, and a separate rounded-header-control token. Keep logo colors fixed across schemes, align custom artwork with site titles, soften pagination titles, and balance single-line code-copy insets.
  - Replace inline syntax highlighting styles with extracted Tasty rules, enforce the rendered styling contract and build-only Tasty/Glaze boundary, and improve search focus, code-group highlighting/copying, optional mobile contents, and hero image dimensions.
  - Define tested Starlight plugin compatibility, custom frontmatter schemas, and a server-side content API. Improve OpenAPI parameter overrides, examples, local references, and authentication requirements.
  - Add typed publishing metadata, preview and version indexing controls, canonical/social/breadcrumb settings, clean per-page Markdown, and copy/download actions for readers and agents.
  - Expand preflight asset checks and add `cookbook check-build` for built output and deployed routes. Generated sites include a complete validation command. Add real packed-consumer, browser/accessibility, upstream, and performance checks.
  - Document versioned upgrades and troubleshooting, build-check complete configuration recipes, and organize guides around developer tasks while preserving existing URLs.

  Migration notes: Google font shorthand now downloads the needed weights/styles and serves them locally; preserve its build cache or select remote delivery explicitly. Stricter contrast and inline-style checks can expose existing custom-theme or plugin problems. Header controls now use `$header-control-radius` independently of `$radius`. See the upgrade guide for details.

### Patch Changes

- Updated dependencies [[`d8678db`](https://github.com/tenphi/cookbook/commit/d8678db5a669731259178467cd1490e0a0e3d03a)]:
  - @tenphi/docs@0.18.0

## 0.17.1

### Patch Changes

- [#95](https://github.com/tenphi/cookbook/pull/95) [`3f65be3`](https://github.com/tenphi/cookbook/commit/3f65be36efa0db2125bfa2af7646d218d80e0016) Thanks [@tenphi](https://github.com/tenphi)! - Restore strong heading and body colors with absolute Glaze tones: body text
  starts at 0 and headings at 4, with normal-mode tone boundaries applied by Glaze.
  Expose the heading palette role and configurable Heading style tree. Update the packaged palette examples to preserve dark
  reading text, adapt it for dark and high-contrast modes, and use contrast
  requirements as minimum safeguards.
- Updated dependencies [[`3f65be3`](https://github.com/tenphi/cookbook/commit/3f65be36efa0db2125bfa2af7646d218d80e0016)]:
  - @tenphi/docs@0.17.1

## 0.17.0

### Minor Changes

- [#75](https://github.com/tenphi/cookbook/pull/75) [`f4f5f13`](https://github.com/tenphi/cookbook/commit/f4f5f132e83e6e5c60dedd91a5e7dcfc4a0673ac) Thanks [@tenphi](https://github.com/tenphi)! - Generate project instructions for coding agents and publish a documentation index and sitemap-aware robots file with static Cookbook sites. Add a guide for agent-assisted setup and checking deployed documentation.

- [#76](https://github.com/tenphi/cookbook/pull/76) [`c4589b8`](https://github.com/tenphi/cookbook/commit/c4589b824ff6404863d30f388e8f56a9c6b86a19) Thanks [@tenphi](https://github.com/tenphi)! - Add static OpenAPI reference pages, documentation version navigation, Starlight plugin forwarding, and Netlify, Cloudflare Pages, and Vercel creator presets. Require Node.js 22.19 or newer and deploy the Cookbook reference site from its release tag.
  Upgrade Starlight to 0.42.4 and add agent skills for Starlight upgrades in Cookbook and Cookbook upgrades in generated sites.

- [#73](https://github.com/tenphi/cookbook/pull/73) [`09d7152`](https://github.com/tenphi/cookbook/commit/09d7152c8bfffba01d76bf28f51b7bac047b3941) Thanks [@tenphi](https://github.com/tenphi)! - Add `theme.fonts` for Google Fonts families and local font files, with semantic body, heading, and code roles. Load font faces through Tasty, validate local files at build time, and make font definitions replaceable in shared config presets.

- [#77](https://github.com/tenphi/cookbook/pull/77) [`0af1bdc`](https://github.com/tenphi/cookbook/commit/0af1bdc295671d4384736ae8c4f0cd056614c416) Thanks [@tenphi](https://github.com/tenphi)! - Accept Glaze color declarations for the brand and semantic palette, including tone, base, and contrast targets. Use declarations in the reference site and theme guides while retaining literal color seed compatibility.

### Patch Changes

- Updated dependencies [[`f4f5f13`](https://github.com/tenphi/cookbook/commit/f4f5f132e83e6e5c60dedd91a5e7dcfc4a0673ac), [`c4589b8`](https://github.com/tenphi/cookbook/commit/c4589b824ff6404863d30f388e8f56a9c6b86a19), [`09d7152`](https://github.com/tenphi/cookbook/commit/09d7152c8bfffba01d76bf28f51b7bac047b3941), [`0af1bdc`](https://github.com/tenphi/cookbook/commit/0af1bdc295671d4384736ae8c4f0cd056614c416)]:
  - @tenphi/docs@0.17.0

## 0.16.0

### Minor Changes

- [#72](https://github.com/tenphi/cookbook/pull/72) [`db5339d`](https://github.com/tenphi/cookbook/commit/db5339d7298df9b8912003ff5ff96398c7692033) Thanks [@tenphi](https://github.com/tenphi)! - Add configurable header buttons with a mobile More menu, a translucent blurred
  header, and a mobile navigation row opening a left drawer with a section
  selector. Hide the table of contents on tablet and mobile, retain plain icon
  button styling, and expose the new layout, header, search, and drawer surfaces
  through theme styles and the header palette role.

### Patch Changes

- [#69](https://github.com/tenphi/cookbook/pull/69) [`7696043`](https://github.com/tenphi/cookbook/commit/76960432f481be38fb67e1669196dc6b8ef2efe0) Thanks [@tenphi](https://github.com/tenphi)! - Increase the default control and card radii, link the header logo to the localized home page, move heading permalinks to a responsive hover-revealed gutter position, and restore icons for every contrast option in the Appearance menu.

- [#67](https://github.com/tenphi/cookbook/pull/67) [`66a8aa2`](https://github.com/tenphi/cookbook/commit/66a8aa2d4b2d8be916a5a5bb13fed0e54d18638c) Thanks [@tenphi](https://github.com/tenphi)! - Use a palette icon and matching mobile button styles for Appearance and a calmer default blue with 68% saturation. Remove unused mobile menu space on pages without a sidebar, and make the mobile navigation fill the viewport below the header without browser popover borders or margins.

- [#72](https://github.com/tenphi/cookbook/pull/72) [`037160c`](https://github.com/tenphi/cookbook/commit/037160cd9093911b6b58cb2dcb95aba2c5ca060a) Thanks [@tenphi](https://github.com/tenphi)! - Copy the full section URL when activating a heading permalink, with keyboard
  support, accessible status messages, and a customizable checkmark confirmation.
  Keep native anchor navigation for modified clicks and when JavaScript is disabled.

- [#71](https://github.com/tenphi/cookbook/pull/71) [`7caaa59`](https://github.com/tenphi/cookbook/commit/7caaa597fdc37d4f6616c25cbc0e11299949954b) Thanks [@tenphi](https://github.com/tenphi)! - Render top-level sidebar groups as permanent section headings with aligned links. Collapse deeper groups until expanded, reveal the current page's ancestors, and remember explicit expansion choices within each navigation tab. Replace vertical rails with indentation, constrain long labels to the sidebar width, and expose the section headings, disclosure carets, active groups, and badges through `theme.styles.Sidebar`. Preserve desktop scroll independently of mobile scrolling and clean up persistence listeners when the sidebar is removed.

  Support optional parent-page links on manual and autogenerated groups. Linked
  headers select their page and open children; only the selected header toggles
  closed. Preserve normal link and keyboard behavior, and highlight only the
  current page instead of its ancestors.

- Updated dependencies [[`7696043`](https://github.com/tenphi/cookbook/commit/76960432f481be38fb67e1669196dc6b8ef2efe0), [`66a8aa2`](https://github.com/tenphi/cookbook/commit/66a8aa2d4b2d8be916a5a5bb13fed0e54d18638c), [`037160c`](https://github.com/tenphi/cookbook/commit/037160cd9093911b6b58cb2dcb95aba2c5ca060a), [`7caaa59`](https://github.com/tenphi/cookbook/commit/7caaa597fdc37d4f6616c25cbc0e11299949954b), [`db5339d`](https://github.com/tenphi/cookbook/commit/db5339d7298df9b8912003ff5ff96398c7692033)]:
  - @tenphi/docs@0.16.0

## 0.15.0

### Minor Changes

- [#65](https://github.com/tenphi/cookbook/pull/65) [`9c373f1`](https://github.com/tenphi/cookbook/commit/9c373f105d8a77cadb0f90d1e0b95024527c8b7c) Thanks [@tenphi](https://github.com/tenphi)! - Use regular-weight body text and refine navigation typography and spacing, combine scheme and contrast in an accessible Appearance panel, and align social links as clear icon buttons. Scale inline code with surrounding text, including tables, and align heading permalink targets and icons. Add SocialIcons and MarkdownInlineCode style customization; the ThemeSelect anatomy now exposes Trigger, Panel, and radio-option sub-elements in place of the previous ThemeSelect and ContrastSelect controls.

### Patch Changes

- Updated dependencies [[`9c373f1`](https://github.com/tenphi/cookbook/commit/9c373f105d8a77cadb0f90d1e0b95024527c8b7c)]:
  - @tenphi/docs@0.15.0

## 0.14.0

### Minor Changes

- [#64](https://github.com/tenphi/cookbook/pull/64) [`20b0233`](https://github.com/tenphi/cookbook/commit/20b023330baaa3d87125df552601687c13003487) Thanks [@tenphi](https://github.com/tenphi)! - Unify project configuration across Astro and the CLI, support local repository starters, reconcile declared package sources with locks, and restore the development server and content watching.

  Add source IDs and roots, repeated mounts, scoped slugs, explicit cross-source links, redirects, reusable configuration presets, HTML sanitization, preserved page metadata, typed component styles and props, and accessible tabs, callouts, and code groups. Update guides and add development and public API regression checks.

  Breaking prerelease changes: locks must match requested package specifiers; slugs are relative to source mounts; safe HTML is preserved by `sanitize` (use `strip` for removal); custom styles move to `theme.customStyles`; `Tabs` expects labeled `Tab` panels. See the migration guide.

- [#62](https://github.com/tenphi/cookbook/pull/62) [`990f3a7`](https://github.com/tenphi/cookbook/commit/990f3a79de225086cf3b5d2376817b0ed9a41c74) Thanks [@tenphi](https://github.com/tenphi)! - Upgrade the renderer to Astro 7.3 and Starlight 0.42, adopt Starlight's
  Popover-based mobile navigation, and use a single graph-backed rendering path
  that is independent of Astro content collections. Render trusted MDX through
  Starlight with relative imports intact, restore a generated 404 page, and
  support content-hashed local hero images, including deployments under Astro
  base paths.

  Harden locked npm content by confining package paths and globs to the artifact,
  revalidating cached trees, rejecting ambiguous lock matches, removing raw HTML
  from untrusted Markdown and HTML-capable frontmatter. Rewrite reference-style
  links and images plus local downloadable files as hashed static assets.

  Align page frontmatter with Starlight (`tableOfContents`, `pagefind`, and
  `banner`), apply sidebar metadata to generated navigation, connect site URL and
  repository metadata to Astro/Starlight, implement repository-link localization
  and explicit raw HTML policies, remove the remaining inactive configuration
  keys, and strengthen runtime and JSON Schema validation.

  Generate projects with the creator's matching Cookbook release, typed
  configuration, and package-manager-aware GitHub Pages workflows. Standardize
  CLI JSON output and report empty documentation graphs as errors.

### Patch Changes

- Updated dependencies [[`20b0233`](https://github.com/tenphi/cookbook/commit/20b023330baaa3d87125df552601687c13003487), [`990f3a7`](https://github.com/tenphi/cookbook/commit/990f3a79de225086cf3b5d2376817b0ed9a41c74)]:
  - @tenphi/docs@0.14.0

## 0.13.0

### Minor Changes

- [#60](https://github.com/tenphi/cookbook/pull/60) [`f7185c5`](https://github.com/tenphi/cookbook/commit/f7185c5695b6bf2bd1142ee557b64ce930a1636c) Thanks [@tenphi](https://github.com/tenphi)! - Re-export the Tasty ESLint plugin, recommended and strict rule maps, and a
  Cookbook validation preset through `/eslint-plugin`. Document and verify
  consumer style linting with ESLint and oxlint, including shared tokens,
  responsive aliases, typography presets, and Cookbook styling imports.
  Support `extends: "@tenphi/cookbook"` and `extends: "@tenphi/starlight"` so
  consumers can add theme names without copying the preset's arrays.

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.13.0

## 0.12.0

### Minor Changes

- [#58](https://github.com/tenphi/cookbook/pull/58) [`e1df4df`](https://github.com/tenphi/cookbook/commit/e1df4df0ff1a9f0a6cbfa7da52ec8e2c2a876e58) Thanks [@tenphi](https://github.com/tenphi)! - Expose Tasty component and global styling tools through `/styling`, including
  typed style objects and `defineComponent(name, options)` for creating
  consumer-owned components with `theme.styles` merged into their defaults.
  Preserve Tasty's generated subcomponents and inferred prop types. Document a
  custom site title with an aligned, linked logo and verify CSS extraction from
  a clean package installation.

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.12.0

## 0.11.3

### Patch Changes

- [#56](https://github.com/tenphi/cookbook/pull/56) [`d937549`](https://github.com/tenphi/cookbook/commit/d937549b46ab27b02fa171fbbf06faeca66c21fa) Thanks [@tenphi](https://github.com/tenphi)! - Preserve explicit media `width` and `height` attributes while keeping unsized
  media responsive.
- Updated dependencies []:
  - @tenphi/docs@0.11.3

## 0.11.2

### Patch Changes

- [#54](https://github.com/tenphi/cookbook/pull/54) [`485eb46`](https://github.com/tenphi/cookbook/commit/485eb4612f4293cfad6b83e0971904c5c828c4b6) Thanks [@tenphi](https://github.com/tenphi)! - Keep Starlight-owned heading permalinks intact instead of wrapping their
  already-rendered headings with a second Cookbook permalink.
- Updated dependencies []:
  - @tenphi/docs@0.11.2

## 0.11.1

### Patch Changes

- [#52](https://github.com/tenphi/cookbook/pull/52) [`c6ca1bd`](https://github.com/tenphi/cookbook/commit/c6ca1bd566b1a9167b13cafb8165899662d1e279) Thanks [@tenphi](https://github.com/tenphi)! - Reduce the default documentation heading weight and relax negative tracking for
  a calmer typography hierarchy while preserving body and branded bold weights.
- Updated dependencies []:
  - @tenphi/docs@0.11.1

## 0.11.0

### Minor Changes

- [#50](https://github.com/tenphi/cookbook/pull/50) [`66ab10c`](https://github.com/tenphi/cookbook/commit/66ab10cafc33d846a3f1fc46d04f0034223209af) Thanks [@tenphi](https://github.com/tenphi)! - Add Starlight-compatible edit links, Git last-updated metadata, multilingual
  configuration, splash and hero frontmatter, visible heading permalinks, and
  Tabler copy controls for ordinary code blocks. Improve the compact mobile
  header and expose all new themed surfaces through `theme.styles`. Generate a
  modern favicon, touch-icon, and web-app icon set by default, with custom source
  artwork available through `site.favicon`. Upgrade the renderer to Tasty 3.8.0.

### Patch Changes

- Updated dependencies [[`66ab10c`](https://github.com/tenphi/cookbook/commit/66ab10cafc33d846a3f1fc46d04f0034223209af)]:
  - @tenphi/docs@0.11.0

## 0.10.2

### Patch Changes

- [#48](https://github.com/tenphi/cookbook/pull/48) [`8801739`](https://github.com/tenphi/cookbook/commit/8801739540b0c080d916c81b02120622da434573) Thanks [@tenphi](https://github.com/tenphi)! - Apply semantic typography through complete Tasty presets so every configured preset field reaches the rendered element.

- Updated dependencies []:
  - @tenphi/docs@0.10.2

## 0.10.1

### Patch Changes

- [#46](https://github.com/tenphi/cookbook/pull/46) [`1ca1405`](https://github.com/tenphi/cookbook/commit/1ca14057656a9725e9531697654a8aa64cb4eb81) Thanks [@tenphi](https://github.com/tenphi)! - Loosen the default heading tracking and apply semantic bold text through Tasty's inherited `strong` preset modifier.

- Updated dependencies []:
  - @tenphi/docs@0.10.1

## 0.10.0

### Minor Changes

- [#44](https://github.com/tenphi/cookbook/pull/44) [`0df2ffb`](https://github.com/tenphi/cookbook/commit/0df2ffb0df205f5e6ca190b7d8105fdf912272ea) Thanks [@tenphi](https://github.com/tenphi)! - Add configuration-based Tasty style customization for the sidebar, desktop
  table of contents, and mobile table of contents. Users provide only partial
  style overrides, which Cookbook merges into each complete base style tree. All
  `theme.styles` entries now use this single object shape; mode wrappers are no
  longer accepted. Complete sub-element metadata and typed suggestions are
  published for every configurable surface.

### Patch Changes

- Updated dependencies [[`0df2ffb`](https://github.com/tenphi/cookbook/commit/0df2ffb0df205f5e6ca190b7d8105fdf912272ea)]:
  - @tenphi/docs@0.10.0

## 0.9.6

### Patch Changes

- [#41](https://github.com/tenphi/cookbook/pull/41) [`49b6155`](https://github.com/tenphi/cookbook/commit/49b615507a60f7f9422ed17a10ea70fe5d23b0f9) Thanks [@tenphi](https://github.com/tenphi)! - Truncate long sidebar and table-of-contents labels with an ellipsis instead of
  letting them overflow their navigation columns.
- Updated dependencies []:
  - @tenphi/docs@0.9.6

## 0.9.5

### Patch Changes

- [#38](https://github.com/tenphi/cookbook/pull/38) [`e515933`](https://github.com/tenphi/cookbook/commit/e51593387f09f66c0bb959a619226adf227ee5b2) Thanks [@tenphi](https://github.com/tenphi)! - Improve TSX and MDX syntax highlighting with distinct component, attribute,
  delimiter, and string colors.
- Updated dependencies []:
  - @tenphi/docs@0.9.5

## 0.9.4

### Patch Changes

- [#35](https://github.com/tenphi/cookbook/pull/35) [`4b1d043`](https://github.com/tenphi/cookbook/commit/4b1d043776860d77a7d576b30e3f5156f7182995) Thanks [@tenphi](https://github.com/tenphi)! - Remove redundant empty rows between lines in rendered diff code blocks.

- Updated dependencies []:
  - @tenphi/docs@0.9.4

## 0.9.3

### Patch Changes

- [#32](https://github.com/tenphi/cookbook/pull/32) [`be10cd5`](https://github.com/tenphi/cookbook/commit/be10cd58ab001a45afd87f5fd67a34f274cd00a5) Thanks [@tenphi](https://github.com/tenphi)! - Add configurable document head elements for analytics scripts and other remote resources.

- [#34](https://github.com/tenphi/cookbook/pull/34) [`e4ebf0a`](https://github.com/tenphi/cookbook/commit/e4ebf0a059266b1ca94ff86ca21372ce39bb0d31) Thanks [@tenphi](https://github.com/tenphi)! - Use the body text color for the footer credit and the brand color for its Cookbook link.

- Updated dependencies [[`be10cd5`](https://github.com/tenphi/cookbook/commit/be10cd58ab001a45afd87f5fd67a34f274cd00a5)]:
  - @tenphi/docs@0.9.3

## 0.9.2

### Patch Changes

- [#30](https://github.com/tenphi/cookbook/pull/30) [`9362386`](https://github.com/tenphi/cookbook/commit/9362386506c472954f51d42f4045b1c5ee6324a6) Thanks [@tenphi](https://github.com/tenphi)! - Hide the native scheme-picker arrows on mobile, center the hamburger icon in its navigation button, and add a default Cookbook credit footer that can be replaced or disabled through component configuration.

- Updated dependencies [[`9362386`](https://github.com/tenphi/cookbook/commit/9362386506c472954f51d42f4045b1c5ee6324a6)]:
  - @tenphi/docs@0.9.2

## 0.9.1

### Patch Changes

- [#27](https://github.com/tenphi/cookbook/pull/27) [`e4bd0b0`](https://github.com/tenphi/cookbook/commit/e4bd0b085fa46e0654e4cc410e37f59d3530cce2) Thanks [@tenphi](https://github.com/tenphi)! - Tighten the spacing between adjacent Markdown list and description-list items.

- Updated dependencies []:
  - @tenphi/docs@0.9.1

## 0.9.0

### Minor Changes

- [#26](https://github.com/tenphi/cookbook/pull/26) [`0394323`](https://github.com/tenphi/cookbook/commit/039432304bc066f1bc7edea98b280e894e4ec1ec) Thanks [@tenphi](https://github.com/tenphi)! - Add theme-aware whole-line highlighting for insertions and deletions in `diff`
  code fences while preserving their visible markers.

### Patch Changes

- [#23](https://github.com/tenphi/cookbook/pull/23) [`0dfb05a`](https://github.com/tenphi/cookbook/commit/0dfb05ad2bfae7d3a434eb2377ce95e06c8e068e) Thanks [@tenphi](https://github.com/tenphi)! - Preload the embedded TSX grammar so MDX code fences receive complete syntax
  highlighting, and verify documented component styles against Tasty's preferred
  property forms.

- [#25](https://github.com/tenphi/cookbook/pull/25) [`bbb8e58`](https://github.com/tenphi/cookbook/commit/bbb8e58c5aa2c084b0cf8c9bcdb4c8ebde5908f8) Thanks [@tenphi](https://github.com/tenphi)! - Keep wide Markdown tables inside the content column and give each overflowing
  table its own horizontal scroll area.
- Updated dependencies []:
  - @tenphi/docs@0.9.0

## 0.8.0

### Minor Changes

- [#21](https://github.com/tenphi/cookbook/pull/21) [`49a21e5`](https://github.com/tenphi/cookbook/commit/49a21e5f4b92cc10dfa1905d32bc996dd8e47f83) Thanks [@tenphi](https://github.com/tenphi)! - Render fenced Mermaid diagrams at build time with responsive light and dark themes,
  and keep hyphenated placeholders such as `<plan-id>` consistently highlighted
  inside Bash code blocks.

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.8.0

## 0.7.0

### Minor Changes

- [#19](https://github.com/tenphi/cookbook/pull/19) [`318863a`](https://github.com/tenphi/cookbook/commit/318863af129665428fbee927001badf1c8745c1a) Thanks [@tenphi](https://github.com/tenphi)! - Style Starlight-owned documentation shell elements through Tasty global styles,
  generate every semantic and status color token with Glaze, and show the project
  logo beside the title in the top navigation bar. Expose the Glaze high-contrast
  palette through a persisted system, normal, or high-contrast appearance control,
  derive calmer borders at one quarter of the brand saturation, and soften the
  elevated surface ramp. Render the open-book logo mark with its Glaze-generated
  foreground token. Expose every direct Cookbook Tasty component through
  `theme.styles`, including `ContrastSelect`, and provide a configurable
  `MarkdownTable` style tree for Starlight-generated tables.

### Patch Changes

- Updated dependencies [[`318863a`](https://github.com/tenphi/cookbook/commit/318863af129665428fbee927001badf1c8745c1a)]:
  - @tenphi/docs@0.7.0

## 0.6.1

### Patch Changes

- [#17](https://github.com/tenphi/cookbook/pull/17) [`8e60ef9`](https://github.com/tenphi/cookbook/commit/8e60ef998824ab97902c3fcd45c04f8937c06a53) Thanks [@tenphi](https://github.com/tenphi)! - Use the full Starlight theme, page outline, search, and Expressive Code renderer
  by default when a project does not define an Astro content collection.
- Updated dependencies [[`8e60ef9`](https://github.com/tenphi/cookbook/commit/8e60ef998824ab97902c3fcd45c04f8937c06a53)]:
  - @tenphi/docs@0.6.1

## 0.6.0

### Minor Changes

- [#16](https://github.com/tenphi/cookbook/pull/16) [`61abff2`](https://github.com/tenphi/cookbook/commit/61abff2c613022df2ab5f621540b8fc99010a895) Thanks [@tenphi](https://github.com/tenphi)! - Move Cookbook UI styling to linted Tasty components and selector styles backed
  by Glaze theme tokens, extract those styles into shared static CSS during Astro
  builds without shipping the Tasty client runtime, and support displaying the
  documented package version beside the site title, inferred from single-package
  npm sources when possible. Cookbook-owned layout, navigation, appearance,
  search, and header UI now use direct `tasty()` components whose defaults can be
  extended or fully replaced through `theme.styles`.

### Patch Changes

- [#14](https://github.com/tenphi/cookbook/pull/14) [`689bf56`](https://github.com/tenphi/cookbook/commit/689bf56abbe9d7ef9eaa76c809bf238eec1ee149) Thanks [@tenphi](https://github.com/tenphi)! - Keep the desktop header divider visible without navigation tabs, and frame
  plain Markdown code blocks with consistent padding, borders, and typography.
- Updated dependencies [[`8e2d9c9`](https://github.com/tenphi/cookbook/commit/8e2d9c936116eca161cd19e4d78165d82b05c9ae)]:
  - @tenphi/docs@0.6.0

## 0.5.0

### Minor Changes

- [#11](https://github.com/tenphi/cookbook/pull/11) [`5ead3fc`](https://github.com/tenphi/cookbook/commit/5ead3fcba924dfa7317d217e8bd5aa1a21c0fa53) Thanks [@tenphi](https://github.com/tenphi)! - Rename the project to Cookbook, publish the public integration as
  `@tenphi/cookbook`, and move the package creator to
  `@tenphi/create-cookbook`.

### Patch Changes

- Updated dependencies [[`5ead3fc`](https://github.com/tenphi/cookbook/commit/5ead3fcba924dfa7317d217e8bd5aa1a21c0fa53)]:
  - @tenphi/docs@0.5.0

## 0.4.0

### Minor Changes

- [#9](https://github.com/tenphi/cookbook/pull/9) [`27bf290`](https://github.com/tenphi/cookbook/commit/27bf290dfaa178e416ec990816ec79839760d390) Thanks [@tenphi](https://github.com/tenphi)! - Add independent per-tab sidebar trees with recursive nesting, route-based tab ownership, and matching standalone renderer support. Expose configured sections in mobile navigation, serve validated local content assets in development, attach the desktop tab row directly to its divider, tighten article spacing, refine responsive header and page-outline placement, and improve table readability and overflow behavior.

### Patch Changes

- Updated dependencies [[`27bf290`](https://github.com/tenphi/cookbook/commit/27bf290dfaa178e416ec990816ec79839760d390)]:
  - @tenphi/docs@0.4.0

## 0.3.0

### Minor Changes

- [#7](https://github.com/tenphi/cookbook/pull/7) [`9ea4169`](https://github.com/tenphi/cookbook/commit/9ea4169c27e2c279a21c7563858359aadbaedd2b) Thanks [@tenphi](https://github.com/tenphi)! - Add a public layout-width token, center the complete documentation frame at a 1400px default maximum, and render a persistent divider beneath desktop navigation tabs.

### Patch Changes

- Updated dependencies [[`9ea4169`](https://github.com/tenphi/cookbook/commit/9ea4169c27e2c279a21c7563858359aadbaedd2b)]:
  - @tenphi/docs@0.3.0

## 0.2.1

### Patch Changes

- [#6](https://github.com/tenphi/cookbook/pull/6) [`45bbffa`](https://github.com/tenphi/cookbook/commit/45bbffa8d54efcbbd406178caa027b6eace0b0e1) Thanks [@tenphi](https://github.com/tenphi)! - Restore structural borders, use 6px control and 10px card radii, self-host
  Onest and JetBrains Mono as the default fonts, and align controls with the
  surface elevation state model and Tabler iconography. Selected navigation uses
  the fixed accent surface in every color scheme, and appearance controls use
  balanced icon, label, and outer spacing. Elevated surfaces use two-step Glaze
  tone intervals instead of approximate text blends. Buttons and search inputs
  use border-defined, shadow-free control styling. The documentation shell is now
  borderless and roomier, with quieter selected navigation, a compact appearance
  control, keyboard-labelled search, and optional primary navigation tabs.

- [#4](https://github.com/tenphi/cookbook/pull/4) [`db4d3c6`](https://github.com/tenphi/cookbook/commit/db4d3c60d0b182341158968dd557b03f8de28641) Thanks [@tenphi](https://github.com/tenphi)! - Apply the public card radius to Expressive Code frames without overriding the
  copy button's intrinsic dimensions.
- Updated dependencies []:
  - @tenphi/docs@0.2.1

## 0.2.0

### Minor Changes

- [#2](https://github.com/tenphi/cookbook/pull/2) [`f8438de`](https://github.com/tenphi/cookbook/commit/f8438de111c229b49910528a83f0bfe729e9a777) Thanks [@tenphi](https://github.com/tenphi)! - Add semantic palette inputs, public shape and layout tokens, composable typography presets with separate body and heading fonts, and consistent token-driven styling across both renderers.

### Patch Changes

- Updated dependencies [[`f8438de`](https://github.com/tenphi/cookbook/commit/f8438de111c229b49910528a83f0bfe729e9a777)]:
  - @tenphi/docs@0.2.0

## 0.1.1

### Patch Changes

- [`e67224e`](https://github.com/tenphi/cookbook/commit/e67224e3cc3822cd3e590a34be31bdd66cd8f778) Thanks [@tenphi](https://github.com/tenphi)! - Render custom-loader Markdown bodies and map Cookbook navigation and component overrides into Starlight.

- Updated dependencies [[`aae3c5e`](https://github.com/tenphi/cookbook/commit/aae3c5e579749ab5ab190408c601ff339e92db6c), [`e67224e`](https://github.com/tenphi/cookbook/commit/e67224e3cc3822cd3e590a34be31bdd66cd8f778)]:
  - @tenphi/docs@0.1.1
