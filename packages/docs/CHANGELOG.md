# @tenphi/docs

## 0.36.2

## 0.36.1

## 0.36.0

## 0.35.4

## 0.35.3

## 0.35.2

## 0.35.1

## 0.35.0

### Minor Changes

- [#221](https://github.com/tenphi/cookbook/pull/221) [`76526fc`](https://github.com/tenphi/cookbook/commit/76526fc95c82e01baf9e10f9bc79b6f559436d4a) Thanks [@tenphi](https://github.com/tenphi)! - A single-line code block stays centered on its copy button at any pixel density. Outline and primary buttons get a soft resting shadow from two new theme tokens, `$button-shadow` and `$button-primary-shadow`. The outline shadow uses the `shadow` color. The primary one uses a new `accent-shadow` palette role, cast by the accent fill, so it is deeper than `shadow` in light and lighter in dark. Both stay transparent in high contrast. To keep buttons flat, set the two shadow tokens to `"none"`.

- [#235](https://github.com/tenphi/cookbook/pull/235) [`20ae767`](https://github.com/tenphi/cookbook/commit/20ae76755fd747fa636c51a5a680e626d0d6737b) Thanks [@tenphi](https://github.com/tenphi)! - Code fences can show code from a file your tests run, so a lesson cannot drift from it. Leave a fence empty and name the file relative to the page, as in ` ```tsx file="./examples/Field.tsx" region="hover" `, in Markdown and MDX alike. `region` picks the lines between VS Code's `#region hover` and `#endregion hover` comments, in any common comment syntax and with spaces allowed in the name, and drops the markers and the shared indentation; without it, the fence shows the whole file. `full` adds the whole file after the excerpt in a disclosure. The page, its copy button and its Markdown copy show the same code, and the Markdown copy reads on its own without the file. `astro dev` refreshes a page when a file it includes changes. Every fence can also mark lines: `{1,4-6}` or `mark={1,4-6}` marks them with an accent edge, and `ins={2}` and `del={3}` mark them as inserted or deleted, with a green or red edge and a `+` or `-`; the code keeps its own background, so its syntax colors keep their contrast, and the copy button leaves out deleted lines. Files stay inside the page's source root, symbolic links included, and a package's pages include only its own files. The build and `cookbook doctor` report a missing file or region, a repeated region name, unbalanced markers, a fence that also has its own code, and a file that is too large or not UTF-8 text, with the page and the fence's line. Style the marks with the new `MarkedLine`, `InsertedMarker` and `DeletedMarker` parts of `theme.styles.MarkdownCodeBlock`.

- [#221](https://github.com/tenphi/cookbook/pull/221) [`76526fc`](https://github.com/tenphi/cookbook/commit/76526fc95c82e01baf9e10f9bc79b6f559436d4a) Thanks [@tenphi](https://github.com/tenphi)! - Borders are a `0.5px` hairline on screens of 2dppx and up, such as Retina displays. The default `$border-width` (the `bw` unit) is `0.5px` there and stays `1px` on lower-density screens, where a browser would round a `0.5px` border up to a whole device pixel while sizes built from `bw` stay `0.5px`, and in high contrast, where a thinner line is harder to see. Where the hairline is drawn, `#border` and `#border-strong` step a quarter further from the surface so the thinner line stays as visible. A site that sets `$border-width` gets that width on every screen with the regular border colors; remove the token to get the hairline. `"$border-width"` in `DEFAULT_THEME_TOKENS` is now a Tasty state map, which `theme.tokens` does not accept, so a theme editor resets it by removing the token. For the same reason, a value in `ResolvedDocsTheme.tokens` is typed as a single value or a state map.

- [#235](https://github.com/tenphi/cookbook/pull/235) [`20ae767`](https://github.com/tenphi/cookbook/commit/20ae76755fd747fa636c51a5a680e626d0d6737b) Thanks [@tenphi](https://github.com/tenphi)! - Add `Example` to `@tenphi/cookbook/components`: a live preview, the outcome a reader should notice and the code behind it in one figure. It takes every `Preview` prop and runs the preview in the same sandboxed iframe. Its Markdown children become the outcome, and each code fence, fences filled from files included, becomes a source tab named by its `title` or language, with one copy button beside the tabs for the open tab. `layout="side-by-side"` puts the sources beside the preview on wide pages. `resize` adds 390 px, 768 px and full-width buttons and a drag handle that resize that preview only, `reset` adds a button that reloads it, and `playground` adds an "Open in Playground" link used as written. The controls are one toolbar, run by UniAria: Tab stops on it once, and the arrow keys, Home and End move between them. With `appearance`, the preview's root gets `data-theme` and `data-contrast` and follows the reader's color scheme and contrast. Without JavaScript the controls stay hidden and every source stays readable under its own label, and the page's Markdown keeps the outcome and the fences in the order written. Style it with `theme.styles.Example` and the source tabs with `theme.styles.CodeTabs`, which code groups build on too; translate the new `exampleSources`, `previewWidth`, `fullWidth`, `resetPreview` and `openInPlayground` messages.

- [#235](https://github.com/tenphi/cookbook/pull/235) [`20ae767`](https://github.com/tenphi/cookbook/commit/20ae76755fd747fa636c51a5a680e626d0d6737b) Thanks [@tenphi](https://github.com/tenphi)! - Headings can keep their links when their text changes or their section moves. End a heading with `{#change-one-state}` to give it a permanent ID, in Markdown and MDX alike, and add old IDs after it, as in `## Change one state {#change-one-state #extending-vs-replacing-state-maps}`: both URLs reach the section, also without JavaScript, and the address bar, table of contents, permalink and Markdown copy use the first. A `redirects` key with a fragment moves one section of a page that stays to another page, as in `"/dsl#extending-vs-replacing-state-maps": "/states#change-one-state"`: the old page keeps a note at the old fragment, which links on without JavaScript and is followed at once, without a Back loop, with it. The build rewrites links to old IDs and moved sections, and reports invalid or shared IDs, ambiguous or broken moves and cycles. `cookbook check-build` checks that every old ID and moved section still has its anchor. Style the note with `theme.styles.MovedSection`, and translate its title with the `sectionMoved` message. A heading that already ended with a `{#…}` block now takes it as its ID instead of showing it.

- [#235](https://github.com/tenphi/cookbook/pull/235) [`20ae767`](https://github.com/tenphi/cookbook/commit/20ae76755fd747fa636c51a5a680e626d0d6737b) Thanks [@tenphi](https://github.com/tenphi)! - `Tabs` and `CodeGroup` run on UniAria's tabs, like an Example's sources, with the same keyboard support, now also after client-side navigation without a script of Cookbook's own. A code group looks like an Example's sources: one card with the tabs, the code on its own surface, and one copy button beside the tabs for the open snippet, as tall as the tabs. Without JavaScript, every panel and snippet still shows under its label. Their parts follow UniAria's anatomy, so a `theme.styles` override needs a change: `Tabs.Button` is `Tabs.Tab`, with `@own([data-selected])` and `@own(:focus-visible)` states instead of `SelectedButton` and `FocusedButton`; the panels, formerly `Tabs.Tab`, are `Tabs.Panel`; `Tab.HiddenHeading` is gone; and `CodeGroup` takes `CodeTabs`' parts, where `CodeGroup.Pre` still styles each snippet's `pre` and `CodeGroup.MarkdownCodeBlock` and `CodeGroup.Code` are gone. See the upgrade notes for 0.35. UniAria is updated to 0.18.1.

### Patch Changes

- [#222](https://github.com/tenphi/cookbook/pull/222) [`ca30c07`](https://github.com/tenphi/cookbook/commit/ca30c07acb6038c81c568d06da463667f86e493c) Thanks [@tenphi](https://github.com/tenphi)! - Update Glaze to 3.3.0 for documentation theme generation.

- [#224](https://github.com/tenphi/cookbook/pull/224) [`9099932`](https://github.com/tenphi/cookbook/commit/909993297f4baf1da4b5d0afb0efe1bad889f10e) Thanks [@tenphi](https://github.com/tenphi)! - Update Glaze to 3.4.0 for documentation theme generation.

- [#230](https://github.com/tenphi/cookbook/pull/230) [`72a2570`](https://github.com/tenphi/cookbook/commit/72a25702cb9b9400ab4c32f051eff0382b654c88) Thanks [@tenphi](https://github.com/tenphi)! - Update Tasty to 3.26.1, Glaze to 3.5.2 and the Tasty ESLint plugin to 1.26.0. The generated CSS of a site looks the same.

  For coding agents: Tasty's and Glaze's harness tools now run each package's own command, so they need `@harnesspm/cli` 0.24.0 or later; an older one skips them with a warning. Tasty adds `tasty:config` and `tasty:config-sync`, and Cookbook's patch of Tasty's "Checking styles" says that both take the same `--setup` as `tasty:styles`, and that `tasty:config` leaves out the names Cookbook's components define on their own roots.

## 0.34.2

## 0.34.1

## 0.34.0

### Minor Changes

- [#210](https://github.com/tenphi/cookbook/pull/210) [`9f0a649`](https://github.com/tenphi/cookbook/commit/9f0a649602d19eb2ab87e751fd6a9c356b6a8c01) Thanks [@tenphi](https://github.com/tenphi)! - Add `createColorTheme(theme)` to `@tenphi/docs`, which returns a site's colors as one Glaze theme, and `configureTastyTheme(theme)` to `@tenphi/renderer`, which configures Tasty with a site's theme as a Cookbook build does. Agent tools use them to read a site's theme. `declareComponentTokensForTools()` in `@tenphi/renderer` tells Tasty's `tasty:styles` tool about the color and token names that Cookbook's components define on their own roots, such as `#callout-text`, so the tool does not report them as undefined; builds never call it. Update Tasty to 3.19.2, whose `tasty:styles` tool resolves `--setup` modules from the current folder and warns about color and token names the theme does not define, and Glaze to 3.2.0, whose `glaze:inspect` tool takes a module inside an installed package.

## 0.33.2

### Patch Changes

- [#207](https://github.com/tenphi/cookbook/pull/207) [`cefaf4c`](https://github.com/tenphi/cookbook/commit/cefaf4c4602d4ed20f3eeef828dea9e2f005dc32) Thanks [@tenphi](https://github.com/tenphi)! - Make borders quieter and refresh the page footer controls. The `border` and `border-strong` roles now take about one eighth (a `0.12` factor) of the brand saturation instead of one fifth, so with a vivid brand they stay close to the soft text color instead of reading as tinted lines. The page actions share the pagination cards' fill, gain copy and download icons, and give clearer hover and pressed feedback. The copy control is now labeled **Copy as Markdown** and briefly shows a check after a successful copy. Pagination hover strengthens the card border, and the **Edit page** link gains a pencil icon, a rounded focus ring, and a stronger resting color than the surrounding metadata. New customizable sub-elements: `PageActions.Active`, `PageActions.Icon`, `PageActions.CopyIcon`, `PageActions.DownloadIcon`, and `Footer.MetaLinkIcon`.

- [#205](https://github.com/tenphi/cookbook/pull/205) [`8221028`](https://github.com/tenphi/cookbook/commit/8221028de8300b1174f48fedcb917f0f7ee87034) Thanks [@tenphi](https://github.com/tenphi)! - Use Tasty 3.18.0 for documentation styling, including state aliases that reference other aliases.

## 0.33.1

### Patch Changes

- [#200](https://github.com/tenphi/cookbook/pull/200) [`5dc7a6f`](https://github.com/tenphi/cookbook/commit/5dc7a6f9cd43918556ef0723dc03470742c1ab6f) Thanks [@tenphi](https://github.com/tenphi)! - Upgrade Glaze to 3.0.1 so theme shadows and glows do not report an unreachable
  step merely because high contrast or a numeric contrast level moved their
  surface. Resolved colors and generated exports are unchanged.

## 0.33.0

### Minor Changes

- [#198](https://github.com/tenphi/cookbook/pull/198) [`25b3158`](https://github.com/tenphi/cookbook/commit/25b315862651d376fd7319612862a7e9fe2ad540) Thanks [@tenphi](https://github.com/tenphi)! - Upgrade Glaze to 3.0.0. Shadows now step an exact number of tones: the built-in `shadow` role steps 8 tones in light and dark and is transparent in high contrast. In the default contrast mode, light shadows look as before and dark ones are noticeably stronger, since 2.x stepped only about 3 tones on a dark page. `theme.glaze.shadowTuning` and a shadow role's own `tuning` take Glaze 3's `objectInfluence`, `tint`, `reach`, and `hueBleed` instead of the removed 2.x fields, and palette roles accept `glow` declarations.

## 0.32.1

## 0.32.0

### Minor Changes

- [#194](https://github.com/tenphi/cookbook/pull/194) [`50cbc33`](https://github.com/tenphi/cookbook/commit/50cbc331aac6186eca3c94d2c85bb3072e6ddde4) Thanks [@tenphi](https://github.com/tenphi)! - Add `CardGrid`, which lays out `Card` elements in one column on narrow screens and two equal-height columns from 40rem, separated only by the grid gap instead of Markdown block spacing. Customize it with `theme.styles.CardGrid`, including its `Card` sub-element.

## 0.31.4

## 0.31.3

### Patch Changes

- [#189](https://github.com/tenphi/cookbook/pull/189) [`895936a`](https://github.com/tenphi/cookbook/commit/895936a2776355bfe433a59d747a6b3077c31084) Thanks [@tenphi](https://github.com/tenphi)! - Upgrade Tasty to 3.17.0 and the Tasty ESLint plugin to 1.15.0, including the two-color fill migration diagnostics and fixes.

## 0.31.2

### Patch Changes

- [#187](https://github.com/tenphi/cookbook/pull/187) [`e8e391f`](https://github.com/tenphi/cookbook/commit/e8e391fc37ae45b640c863770ce963d602356b83) Thanks [@tenphi](https://github.com/tenphi)! - Upgrade Glaze to 2.0.2 for theme generation and packaged upstream documentation.

## 0.31.1

### Patch Changes

- [#184](https://github.com/tenphi/cookbook/pull/184) [`ff84d1f`](https://github.com/tenphi/cookbook/commit/ff84d1f165288684cbbeb7ad247bdd8b0535e3d8) Thanks [@tenphi](https://github.com/tenphi)! - Update Tasty to 3.16.0 and the renderer’s Tasty lint tooling to 1.14.0.

## 0.31.0

## 0.30.2

### Patch Changes

- [#180](https://github.com/tenphi/cookbook/pull/180) [`a406b29`](https://github.com/tenphi/cookbook/commit/a406b297cd538db788d7cd593f34cde90b31e4ec) Thanks [@tenphi](https://github.com/tenphi)! - Keep the mobile navigation header and footer visible around an independently scrolling navigation tree, separated by borders. Use the shared Select popover for section navigation, matching language and version controls while retaining existing style customization names.

  Reduce mobile footer padding and distinguish selector headings from selectable options with smaller, uppercase labels. Customize their typography through `theme.presets["control-label"]`.

  Honor UniAria's entering state so the section selector fades in as well as out, while respecting reduced motion.

## 0.30.1

## 0.30.0

### Minor Changes

- [#172](https://github.com/tenphi/cookbook/pull/172) [`010c02a`](https://github.com/tenphi/cookbook/commit/010c02a45430d7717bbeef52eb02162e442722af) Thanks [@tenphi](https://github.com/tenphi)! - `components.overrides` now rejects names that are not Cookbook component slots with `DOCS_CONFIG_UNKNOWN_KEY`; its type and JSON schema list every slot. `cookbook doctor` resolves override paths from the Astro project directory, as the build does: `./` paths and package specifiers resolve from the app, and a value such as `src/Header.astro` is reported as `DOCS_COMPONENT_UNRESOLVED`. `DocsProject` exposes the `directory` searched for configuration.

  Package pages no longer receive an edit link generated from `editLink.baseUrl`, which pointed into the site's repository at a file that exists only in the npm artifact. A package page's own `editUrl` still applies.

### Patch Changes

- [#175](https://github.com/tenphi/cookbook/pull/175) [`2ab65d3`](https://github.com/tenphi/cookbook/commit/2ab65d397de9402f5d258ff83109d555c39b56c2) Thanks [@tenphi](https://github.com/tenphi)! - Upgrade Tasty from 3.11.2 to 3.14.0 and the Tasty ESLint plugin from 1.8.0 to 1.12.0. Tasty now emits working `transition: none` declarations for reduced motion, composes color opacity suffixes with `color-mix()`, and omits disabled spacing and size declarations. See the migration guide for custom translucent colors, numeric alpha tokens, and styles that relied on `false` emitting defaults.

  Use the plugin's built-in `mergeStyles` argument validation instead of a custom registration, so base styles require defaults while later arguments remain partial overrides. Remove an obsolete lint suppression for a value fixed during module evaluation.

## 0.29.0

### Minor Changes

- [#169](https://github.com/tenphi/cookbook/pull/169) [`8a7dc97`](https://github.com/tenphi/cookbook/commit/8a7dc9762874de35ef99341d62fcd206b1334c79) Thanks [@tenphi](https://github.com/tenphi)! - Update Tasty to 3.11.1 and the Tasty ESLint plugin to 1.7.2. Built-in styles now follow Tasty's style guidelines. They use spacing, radius, and border units instead of token arithmetic and `hide` instead of `display: none`. Transitions use semantic names that honor per-property duration tokens, and every state map has a default state. The renderer no longer needs file-wide lint exemptions. Tasty now emits each configured `@property` once, so spacing tokens keep their `inherits: false` registration.

  Code blocks, steps, the search button, the skip link, and the mobile header-link panel use logical spacing and positions, so they mirror correctly in right-to-left locales. Table header cells round their top corners without depending on direction. Card's `fill`, `shadow`, and `translate` overrides now also apply to linked cards, whose hover and pressed states live in Card's own state maps.

  Remove the `clear` palette role: Tasty now compiles `#clear` to `transparent`, so a customized `theme.palette.clear` no longer has any effect. See the migration guide for overrides that now use logical properties or `hide`.

### Patch Changes

- [#171](https://github.com/tenphi/cookbook/pull/171) [`940f785`](https://github.com/tenphi/cookbook/commit/940f785b34b2631e850f3cbfcba713282bc53048) Thanks [@tenphi](https://github.com/tenphi)! - Update Tasty to 3.11.2 and the Tasty ESLint plugin to 1.8.0. On a sub-element whose selector ends in a pseudo-element, `@own(...)` now describes the pseudo-element itself. Tasty ignores modifier, attribute, class, and tree-position states there with a warning instead of emitting selectors that never match. The `@tenphi/cookbook/eslint-plugin` presets accept every standard pseudo-class, such as `:popover-open` and `:dir(rtl)`, and no longer report conditions on the element a pseudo-element belongs to. The new `tasty/no-ignored-pseudo-element-state` rule reports ignored states as errors. Built-in styles drop the lint exceptions these limitations required.

## 0.28.0

## 0.27.0

## 0.26.0

## 0.25.4

## 0.25.3

## 0.25.2

## 0.25.1

### Patch Changes

- [#153](https://github.com/tenphi/cookbook/pull/153) [`c3448e8`](https://github.com/tenphi/cookbook/commit/c3448e866b5fafb84608e6220fd03bf0623be570) Thanks [@tenphi](https://github.com/tenphi)! - Follow Astro's `trailingSlash` and `build.format` for page URLs. Sites built
  with `build.format: "file"` now resolve every page instead of rendering an
  untitled `noindex` fallback, and `check-build` accepts `guide.html` output.
  Internal links, alias redirects, language and version switchers, search
  results, canonicals, and `llms.txt` now share one URL format. With the default
  directory output, internal links end with a slash (`/guide/`) to match their
  canonicals and avoid a host redirect on every navigation.

## 0.25.0

## 0.24.0

### Minor Changes

- [#149](https://github.com/tenphi/cookbook/pull/149) [`fefabb1`](https://github.com/tenphi/cookbook/commit/fefabb15c2c00e0be78cf4b57541dae4ea733223) Thanks [@tenphi](https://github.com/tenphi)! - Add client navigation over static documentation pages with preserved appearance,
  sidebar state and scroll, and localized search queries. Load the router on link
  hover, focus, or click to keep the initial page lightweight. Reset article scroll on
  page changes while retaining fragment navigation. Apply saved appearance before
  the first paint, including when Head or Header is replaced. Custom client scripts
  can initialize on `astro:page-load` or use custom-element lifecycle callbacks.

## 0.23.0

### Patch Changes

- [#147](https://github.com/tenphi/cookbook/pull/147) [`66fd40a`](https://github.com/tenphi/cookbook/commit/66fd40a14b99a870c55b8dcfb30061dfccb42c56) Thanks [@tenphi](https://github.com/tenphi)! - Use Tasty element identities for owned anatomy and modifiers for state, while preserving stable root classes and Logo’s root class prop. Simplify Markdown conditions and move diff/copy state to its owning code-block wrapper. Keep hero buttons and pagination links stationary on hover, preserve customized pagination borders, and give minimal actions outline geometry with a transparent border.

  Variant and syntax category overrides express conditions in property state maps. See the migration guide for sub-element/modifier replacements and shared prose states.

  Unify responsive aliases as `@sm`, `@md`, and `@lg`, matching wider viewports; use negation for narrower layouts. Preserve the existing thresholds. Use native `:is(:popover-open)` for popovers and direct media conditions for component-specific thresholds. Remove the unused shell and medium-layout aliases; the migration guide covers renamed and removed aliases, including custom breakpoint definitions.

  Upgrade the shared Tasty dependency to 3.9.10, preserving environment checks in production consumers.

## 0.22.1

## 0.22.0

### Minor Changes

- [#143](https://github.com/tenphi/cookbook/pull/143) [`a211d15`](https://github.com/tenphi/cookbook/commit/a211d15ccb61442e58459205637a1ad3eb8e1c33) Thanks [@tenphi](https://github.com/tenphi)! - Support plain-text sidebar badges on navigation links, groups, and page
  frontmatter. Badges use the brand-derived accent palette by default and can be
  customized through `theme.styles.Sidebar.Badge`.

### Patch Changes

- [#143](https://github.com/tenphi/cookbook/pull/143) [`a211d15`](https://github.com/tenphi/cookbook/commit/a211d15ccb61442e58459205637a1ad3eb8e1c33) Thanks [@tenphi](https://github.com/tenphi)! - Update Tasty to 3.9.9, the Tasty ESLint plugin to 1.6.0, and Glaze to 2.0.1.
  Use component-owned tokens and shared focus tokens for lengths checked by the
  updated plugin, and express fully rounded shapes with Tasty's `round` radius.

## 0.21.4

## 0.21.3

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

## 0.21.1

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

## 0.20.5

### Patch Changes

- [#128](https://github.com/tenphi/cookbook/pull/128) [`367bed1`](https://github.com/tenphi/cookbook/commit/367bed14194acfbf724bca500eb93af8f6bca793) Thanks [@tenphi](https://github.com/tenphi)! - Showcase Spanish, Russian, Japanese, and Simplified Chinese on the Cookbook home and Getting Started pages. Keep untranslated guides reachable through English fallback links and localize the header navigation. Render the language and version selectors with a shared, configurable, server-rendered popover, including a mobile sidebar placement for language. Align their transitions with the Appearance and links menus and refine the globe icon.

## 0.20.4

### Patch Changes

- [#125](https://github.com/tenphi/cookbook/pull/125) [`c032992`](https://github.com/tenphi/cookbook/commit/c032992d34027ae05949be9e9a173b88c4241e04) Thanks [@tenphi](https://github.com/tenphi)! - Polish the header, sidebar, and search dialog. Keep search controls visible while results scroll, show localized result counts, and prevent Pagefind from adding inline input styles.

## 0.20.3

## 0.20.2

## 0.20.1

## 0.20.0

## 0.19.2

## 0.19.1

### Patch Changes

- [#114](https://github.com/tenphi/cookbook/pull/114) [`c0d02ef`](https://github.com/tenphi/cookbook/commit/c0d02ef721c6b5ad10ca71f00360f64ffee91753) Thanks [@tenphi](https://github.com/tenphi)! - Tint dark code surfaces with the configured brand hue and restore the active desktop table-of-contents link as readers scroll.

## 0.19.0

### Minor Changes

- [#112](https://github.com/tenphi/cookbook/pull/112) [`4fc3e3e`](https://github.com/tenphi/cookbook/commit/4fc3e3e8c1c6d95f41c47f0d4b22f835d4950894) Thanks [@tenphi](https://github.com/tenphi)! - Replace Starlight with Cookbook's own Astro renderer and publish it as `@tenphi/renderer`. Keep the documentation graph, navigation, search, Tasty and Glaze theme, and server-rendered component overrides. Render GitHub alert blockquotes directly in Markdown and MDX, and accept Astro Markdown plugins without Starlight plugin hooks.

  Direct renderer consumers must change `@tenphi/starlight` imports to `@tenphi/renderer`. Custom component overrides must use `Astro.locals.cookbookRoute`, and the renamed theme style surfaces are `Header` and `MarkdownAlert`. See the migration guide for plugin and style changes.

  Renderer-owned markup now uses Cookbook class names. Custom selectors that targeted the previous markup need updating; use named `theme.styles` surfaces where possible.

## 0.18.2

### Patch Changes

- [#109](https://github.com/tenphi/cookbook/pull/109) [`716f515`](https://github.com/tenphi/cookbook/commit/716f515c462ede40aa66b34be38a485cc1e519c2) Thanks [@tenphi](https://github.com/tenphi)! - Keep primary button and hero logo fills brand-colored in dark mode with fixed Glaze palette roles. Link Glaze and Tasty from their first mentions in the styling overview.
  Render Next first in the page navigation's source and keyboard order, with responsive placement in CSS and no client-side reordering.
  Give inactive sidebar items a slightly softer semantic color than the shared secondary text, while retaining stronger high-contrast colors and a palette override.

## 0.18.1

### Patch Changes

- [#106](https://github.com/tenphi/cookbook/pull/106) [`a0265b4`](https://github.com/tenphi/cookbook/commit/a0265b4763b21ef015866c85b631947f0a2a3c1f) Thanks [@tenphi](https://github.com/tenphi)! - Repair the clean npm creator path, validate generated theme types, allow custom components before the first Markdown page, and report unused custom style names. Make the style surface reference easier to navigate.

- [#108](https://github.com/tenphi/cookbook/pull/108) [`f10f85e`](https://github.com/tenphi/cookbook/commit/f10f85ebed69494d43b647ec13ec3125b4107aad) Thanks [@tenphi](https://github.com/tenphi)! - Explain how Cookbook combines Glaze palettes and Tasty design tokens, state maps, and direct style overrides in its static theme workflow.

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

## 0.17.1

### Patch Changes

- [#95](https://github.com/tenphi/cookbook/pull/95) [`3f65be3`](https://github.com/tenphi/cookbook/commit/3f65be36efa0db2125bfa2af7646d218d80e0016) Thanks [@tenphi](https://github.com/tenphi)! - Restore strong heading and body colors with absolute Glaze tones: body text
  starts at 0 and headings at 4, with normal-mode tone boundaries applied by Glaze.
  Expose the heading palette role and configurable Heading style tree. Update the packaged palette examples to preserve dark
  reading text, adapt it for dark and high-contrast modes, and use contrast
  requirements as minimum safeguards.

## 0.17.0

### Minor Changes

- [#75](https://github.com/tenphi/cookbook/pull/75) [`f4f5f13`](https://github.com/tenphi/cookbook/commit/f4f5f132e83e6e5c60dedd91a5e7dcfc4a0673ac) Thanks [@tenphi](https://github.com/tenphi)! - Generate project instructions for coding agents and publish a documentation index and sitemap-aware robots file with static Cookbook sites. Add a guide for agent-assisted setup and checking deployed documentation.

- [#76](https://github.com/tenphi/cookbook/pull/76) [`c4589b8`](https://github.com/tenphi/cookbook/commit/c4589b824ff6404863d30f388e8f56a9c6b86a19) Thanks [@tenphi](https://github.com/tenphi)! - Add static OpenAPI reference pages, documentation version navigation, Starlight plugin forwarding, and Netlify, Cloudflare Pages, and Vercel creator presets. Require Node.js 22.19 or newer and deploy the Cookbook reference site from its release tag.
  Upgrade Starlight to 0.42.4 and add agent skills for Starlight upgrades in Cookbook and Cookbook upgrades in generated sites.

- [#73](https://github.com/tenphi/cookbook/pull/73) [`09d7152`](https://github.com/tenphi/cookbook/commit/09d7152c8bfffba01d76bf28f51b7bac047b3941) Thanks [@tenphi](https://github.com/tenphi)! - Add `theme.fonts` for Google Fonts families and local font files, with semantic body, heading, and code roles. Load font faces through Tasty, validate local files at build time, and make font definitions replaceable in shared config presets.

- [#77](https://github.com/tenphi/cookbook/pull/77) [`0af1bdc`](https://github.com/tenphi/cookbook/commit/0af1bdc295671d4384736ae8c4f0cd056614c416) Thanks [@tenphi](https://github.com/tenphi)! - Accept Glaze color declarations for the brand and semantic palette, including tone, base, and contrast targets. Use declarations in the reference site and theme guides while retaining literal color seed compatibility.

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

## 0.15.0

### Minor Changes

- [#65](https://github.com/tenphi/cookbook/pull/65) [`9c373f1`](https://github.com/tenphi/cookbook/commit/9c373f105d8a77cadb0f90d1e0b95024527c8b7c) Thanks [@tenphi](https://github.com/tenphi)! - Use regular-weight body text and refine navigation typography and spacing, combine scheme and contrast in an accessible Appearance panel, and align social links as clear icon buttons. Scale inline code with surrounding text, including tables, and align heading permalink targets and icons. Add SocialIcons and MarkdownInlineCode style customization; the ThemeSelect anatomy now exposes Trigger, Panel, and radio-option sub-elements in place of the previous ThemeSelect and ContrastSelect controls.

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

## 0.13.0

## 0.12.0

## 0.11.3

## 0.11.2

## 0.11.1

## 0.11.0

### Minor Changes

- [#50](https://github.com/tenphi/cookbook/pull/50) [`66ab10c`](https://github.com/tenphi/cookbook/commit/66ab10cafc33d846a3f1fc46d04f0034223209af) Thanks [@tenphi](https://github.com/tenphi)! - Add Starlight-compatible edit links, Git last-updated metadata, multilingual
  configuration, splash and hero frontmatter, visible heading permalinks, and
  Tabler copy controls for ordinary code blocks. Improve the compact mobile
  header and expose all new themed surfaces through `theme.styles`. Generate a
  modern favicon, touch-icon, and web-app icon set by default, with custom source
  artwork available through `site.favicon`. Upgrade the renderer to Tasty 3.8.0.

## 0.10.2

## 0.10.1

## 0.10.0

### Minor Changes

- [#44](https://github.com/tenphi/cookbook/pull/44) [`0df2ffb`](https://github.com/tenphi/cookbook/commit/0df2ffb0df205f5e6ca190b7d8105fdf912272ea) Thanks [@tenphi](https://github.com/tenphi)! - Add configuration-based Tasty style customization for the sidebar, desktop
  table of contents, and mobile table of contents. Users provide only partial
  style overrides, which Cookbook merges into each complete base style tree. All
  `theme.styles` entries now use this single object shape; mode wrappers are no
  longer accepted. Complete sub-element metadata and typed suggestions are
  published for every configurable surface.

## 0.9.6

## 0.9.5

## 0.9.4

## 0.9.3

### Patch Changes

- [#32](https://github.com/tenphi/cookbook/pull/32) [`be10cd5`](https://github.com/tenphi/cookbook/commit/be10cd58ab001a45afd87f5fd67a34f274cd00a5) Thanks [@tenphi](https://github.com/tenphi)! - Add configurable document head elements for analytics scripts and other remote resources.

## 0.9.2

### Patch Changes

- [#30](https://github.com/tenphi/cookbook/pull/30) [`9362386`](https://github.com/tenphi/cookbook/commit/9362386506c472954f51d42f4045b1c5ee6324a6) Thanks [@tenphi](https://github.com/tenphi)! - Hide the native scheme-picker arrows on mobile, center the hamburger icon in its navigation button, and add a default Cookbook credit footer that can be replaced or disabled through component configuration.

## 0.9.1

## 0.9.0

## 0.8.0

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

## 0.6.1

### Patch Changes

- [#17](https://github.com/tenphi/cookbook/pull/17) [`8e60ef9`](https://github.com/tenphi/cookbook/commit/8e60ef998824ab97902c3fcd45c04f8937c06a53) Thanks [@tenphi](https://github.com/tenphi)! - Use the full Starlight theme, page outline, search, and Expressive Code renderer
  by default when a project does not define an Astro content collection.

## 0.6.0

### Minor Changes

- [#16](https://github.com/tenphi/cookbook/pull/16) [`8e2d9c9`](https://github.com/tenphi/cookbook/commit/8e2d9c936116eca161cd19e4d78165d82b05c9ae) Thanks [@tenphi](https://github.com/tenphi)! - Add typed Cookbook component-style configuration with explicit extension and
  full-replacement modes, and expose the brand-colored Cookbook logo as a public
  Tasty component.

## 0.5.0

### Minor Changes

- [#11](https://github.com/tenphi/cookbook/pull/11) [`5ead3fc`](https://github.com/tenphi/cookbook/commit/5ead3fcba924dfa7317d217e8bd5aa1a21c0fa53) Thanks [@tenphi](https://github.com/tenphi)! - Rename the project to Cookbook, publish the public integration as
  `@tenphi/cookbook`, and move the package creator to
  `@tenphi/create-cookbook`.

## 0.4.0

### Minor Changes

- [#9](https://github.com/tenphi/cookbook/pull/9) [`27bf290`](https://github.com/tenphi/cookbook/commit/27bf290dfaa178e416ec990816ec79839760d390) Thanks [@tenphi](https://github.com/tenphi)! - Add independent per-tab sidebar trees with recursive nesting, route-based tab ownership, and matching standalone renderer support. Expose configured sections in mobile navigation, serve validated local content assets in development, attach the desktop tab row directly to its divider, tighten article spacing, refine responsive header and page-outline placement, and improve table readability and overflow behavior.

## 0.3.0

### Minor Changes

- [#7](https://github.com/tenphi/cookbook/pull/7) [`9ea4169`](https://github.com/tenphi/cookbook/commit/9ea4169c27e2c279a21c7563858359aadbaedd2b) Thanks [@tenphi](https://github.com/tenphi)! - Add a public layout-width token, center the complete documentation frame at a 1400px default maximum, and render a persistent divider beneath desktop navigation tabs.

## 0.2.1

## 0.2.0

### Minor Changes

- [#2](https://github.com/tenphi/cookbook/pull/2) [`f8438de`](https://github.com/tenphi/cookbook/commit/f8438de111c229b49910528a83f0bfe729e9a777) Thanks [@tenphi](https://github.com/tenphi)! - Add semantic palette inputs, public shape and layout tokens, composable typography presets with separate body and heading fonts, and consistent token-driven styling across both renderers.

## 0.1.1

### Patch Changes

- [`aae3c5e`](https://github.com/tenphi/cookbook/commit/aae3c5e579749ab5ab190408c601ff339e92db6c) Thanks [@tenphi](https://github.com/tenphi)! - Keep registry package discovery compatible with the documented Node 22.14 minimum.

- [`e67224e`](https://github.com/tenphi/cookbook/commit/e67224e3cc3822cd3e590a34be31bdd66cd8f778) Thanks [@tenphi](https://github.com/tenphi)! - Render custom-loader Markdown bodies and map Cookbook navigation and component overrides into Starlight.
