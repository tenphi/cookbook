# @tenphi/create-cookbook

## 0.36.2

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.36.2

## 0.36.1

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.36.1

## 0.36.0

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.36.0

## 0.35.4

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.35.4

## 0.35.3

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.35.3

## 0.35.2

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.35.2

## 0.35.1

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.35.1

## 0.35.0

### Patch Changes

- Updated dependencies [[`76526fc`](https://github.com/tenphi/cookbook/commit/76526fc95c82e01baf9e10f9bc79b6f559436d4a), [`20ae767`](https://github.com/tenphi/cookbook/commit/20ae76755fd747fa636c51a5a680e626d0d6737b), [`76526fc`](https://github.com/tenphi/cookbook/commit/76526fc95c82e01baf9e10f9bc79b6f559436d4a), [`20ae767`](https://github.com/tenphi/cookbook/commit/20ae76755fd747fa636c51a5a680e626d0d6737b), [`20ae767`](https://github.com/tenphi/cookbook/commit/20ae76755fd747fa636c51a5a680e626d0d6737b), [`20ae767`](https://github.com/tenphi/cookbook/commit/20ae76755fd747fa636c51a5a680e626d0d6737b), [`ca30c07`](https://github.com/tenphi/cookbook/commit/ca30c07acb6038c81c568d06da463667f86e493c), [`9099932`](https://github.com/tenphi/cookbook/commit/909993297f4baf1da4b5d0afb0efe1bad889f10e), [`72a2570`](https://github.com/tenphi/cookbook/commit/72a25702cb9b9400ab4c32f051eff0382b654c88)]:
  - @tenphi/docs@0.35.0

## 0.34.2

### Patch Changes

- [#218](https://github.com/tenphi/cookbook/pull/218) [`7172e51`](https://github.com/tenphi/cookbook/commit/7172e51e7c4100c3d7e4d94a2aaa1f2096cf4302) Thanks [@tenphi](https://github.com/tenphi)! - The agent harness, the docs and the `upgrade-cookbook` skill now name harnesspm by its new package, `@harnesspm/cli`, and type `npx -y @harnesspm/cli`, which also works outside the project folder.

- Updated dependencies []:
  - @tenphi/docs@0.34.2

## 0.34.1

### Patch Changes

- [#214](https://github.com/tenphi/cookbook/pull/214) [`ffcc0a5`](https://github.com/tenphi/cookbook/commit/ffcc0a5330400c5a9bf2181ad12dea884c95f307) Thanks [@tenphi](https://github.com/tenphi)! - New sites also get a `CLAUDE.md` that imports `AGENTS.md`. Claude Code reads `AGENTS.md` only when no `CLAUDE.md` exists in its folder or above, so a site created with `--source` inside a repository that has one lost its agent instructions in Claude Code. An existing `CLAUDE.md` is kept.

- Updated dependencies []:
  - @tenphi/docs@0.34.1

## 0.34.0

### Patch Changes

- [#210](https://github.com/tenphi/cookbook/pull/210) [`9f0a649`](https://github.com/tenphi/cookbook/commit/9f0a649602d19eb2ab87e751fd6a9c356b6a8c01) Thanks [@tenphi](https://github.com/tenphi)! - Ship an agent harness for [harnesspm](https://harnesspm.tenphi.me) in `@tenphi/cookbook`. A site that sets up harnesspm gives its coding agent a short Cookbook rule, an index of the installed docs (`docs/llms.txt`, also useful without harnesspm), and the Tasty, Glaze, and Tasty lint harnesses of the versions Cookbook uses. Cookbook adapts their rules: colors come from `theme.brand` and `theme.palette`, lint needs a `tasty.config.ts` built with `createValidationConfig(docs.theme)`, and `harness/dev.harnesspm/theme.mjs` loads a site's `docs.config.ts`, so `tasty:styles --setup` and `glaze:inspect` see the site's tokens, units, presets, states, and palette. It also replaces Glaze's `glaze-theme` skill with the steps for a site's `theme.palette`, which needs harnesspm 0.10.1 or later. `@tenphi/cookbook` now depends on `@tenphi/tasty`, `@tenphi/glaze`, and `@tenphi/eslint-plugin-tasty` directly, at the versions the renderer already installs. The Glaze guides packaged in `docs/upstream/glaze/` are plain Markdown from Glaze 3.2.0, so their examples read offline too. The Tasty lint plugin 1.21.3 makes `tasty-lint:check` and the edit hook follow a site's lint config set up through `@tenphi/cookbook/eslint-plugin` or `oxlint.config.mjs`, and its edit hook tells the agent when `eslint` is missing, as in Yarn sites. The docs now have two parts, **For humans** and **For AI agents**, with new [For AI agents](https://cookbook.tenphi.me/agents/), [Ask your agent](https://cookbook.tenphi.me/ask-your-agent/), and [Agent harness](https://cookbook.tenphi.me/agent-harness/) pages. Generated sites point their agents at the new start page and mention harnesspm as an option, and the upgrade skill runs `harnesspm sync` and `sync --check` in sites that use it.

- Updated dependencies [[`9f0a649`](https://github.com/tenphi/cookbook/commit/9f0a649602d19eb2ab87e751fd6a9c356b6a8c01)]:
  - @tenphi/docs@0.34.0

## 0.33.2

### Patch Changes

- Updated dependencies [[`cefaf4c`](https://github.com/tenphi/cookbook/commit/cefaf4c4602d4ed20f3eeef828dea9e2f005dc32), [`8221028`](https://github.com/tenphi/cookbook/commit/8221028de8300b1174f48fedcb917f0f7ee87034)]:
  - @tenphi/docs@0.33.2

## 0.33.1

### Patch Changes

- Updated dependencies [[`5dc7a6f`](https://github.com/tenphi/cookbook/commit/5dc7a6f9cd43918556ef0723dc03470742c1ab6f)]:
  - @tenphi/docs@0.33.1

## 0.33.0

### Patch Changes

- Updated dependencies [[`25b3158`](https://github.com/tenphi/cookbook/commit/25b315862651d376fd7319612862a7e9fe2ad540)]:
  - @tenphi/docs@0.33.0

## 0.32.1

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.32.1

## 0.32.0

### Patch Changes

- Updated dependencies [[`50cbc33`](https://github.com/tenphi/cookbook/commit/50cbc331aac6186eca3c94d2c85bb3072e6ddde4)]:
  - @tenphi/docs@0.32.0

## 0.31.4

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.31.4

## 0.31.3

### Patch Changes

- Updated dependencies [[`895936a`](https://github.com/tenphi/cookbook/commit/895936a2776355bfe433a59d747a6b3077c31084)]:
  - @tenphi/docs@0.31.3

## 0.31.2

### Patch Changes

- Updated dependencies [[`e8e391f`](https://github.com/tenphi/cookbook/commit/e8e391fc37ae45b640c863770ce963d602356b83)]:
  - @tenphi/docs@0.31.2

## 0.31.1

### Patch Changes

- Updated dependencies [[`ff84d1f`](https://github.com/tenphi/cookbook/commit/ff84d1f165288684cbbeb7ad247bdd8b0535e3d8)]:
  - @tenphi/docs@0.31.1

## 0.31.0

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.31.0

## 0.30.2

### Patch Changes

- Updated dependencies [[`a406b29`](https://github.com/tenphi/cookbook/commit/a406b297cd538db788d7cd593f34cde90b31e4ec)]:
  - @tenphi/docs@0.30.2

## 0.30.1

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.30.1

## 0.30.0

### Patch Changes

- [#172](https://github.com/tenphi/cookbook/pull/172) [`010c02a`](https://github.com/tenphi/cookbook/commit/010c02a45430d7717bbeef52eb02162e442722af) Thanks [@tenphi](https://github.com/tenphi)! - `--deploy github-pages` now writes the workflow where GitHub runs it. For a site created inside an existing Git repository, such as `docs-site/` after `--source .`, the creator writes `.github/workflows/deploy-docs.yml` at the repository root, runs the build in the site directory, prints the workflow path, and stops without writing files if that workflow already exists.

  Yarn sites get `.yarnrc.yml` with `nodeLinker: node-modules`, because Cookbook does not support Plug'n'Play, and an empty `yarn.lock` so they install as their own project inside an existing Yarn repository. The generated upgrade skill runs the site's `validate` script, which includes the built-output checks.

- [#172](https://github.com/tenphi/cookbook/pull/172) [`010c02a`](https://github.com/tenphi/cookbook/commit/010c02a45430d7717bbeef52eb02162e442722af) Thanks [@tenphi](https://github.com/tenphi)! - Review and correct the packaged documentation. The configuration reference now follows the configuration's top-level keys and documents every page frontmatter field, the table of contents defaults, source-level navigation, and how package sources choose pages. The CLI reference lists the generated project scripts, the exact `validate` steps, creator defaults, Yarn setup, and every diagnostic code. The upgrade guide is ordered by release, including the 0.21–0.29 changes. Logo setup moves to the theme guide, and the custom components guide documents `createValidationConfig()`. Examples cover content layouts, languages, and previews; theme recipes cover branding, component styles, fonts, and shared themes.

  Corrected facts include the APCA floors for accent text and filled controls, border saturation, the overlay's Glaze mode, GitHub alert sub-elements and colors, breadcrumb thresholds, badge palette role names, the state alias count, and component override path resolution. Package READMEs now link to the published documentation and list the complete styling and lint exports.

- Updated dependencies [[`010c02a`](https://github.com/tenphi/cookbook/commit/010c02a45430d7717bbeef52eb02162e442722af), [`2ab65d3`](https://github.com/tenphi/cookbook/commit/2ab65d397de9402f5d258ff83109d555c39b56c2)]:
  - @tenphi/docs@0.30.0

## 0.29.0

### Patch Changes

- Updated dependencies [[`8a7dc97`](https://github.com/tenphi/cookbook/commit/8a7dc9762874de35ef99341d62fcd206b1334c79), [`940f785`](https://github.com/tenphi/cookbook/commit/940f785b34b2631e850f3cbfcba713282bc53048)]:
  - @tenphi/docs@0.29.0

## 0.28.0

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.28.0

## 0.27.0

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.27.0

## 0.26.0

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.26.0

## 0.25.4

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.25.4

## 0.25.3

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.25.3

## 0.25.2

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.25.2

## 0.25.1

### Patch Changes

- Updated dependencies [[`c3448e8`](https://github.com/tenphi/cookbook/commit/c3448e866b5fafb84608e6220fd03bf0623be570)]:
  - @tenphi/docs@0.25.1

## 0.25.0

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.25.0

## 0.24.0

### Patch Changes

- Updated dependencies [[`fefabb1`](https://github.com/tenphi/cookbook/commit/fefabb15c2c00e0be78cf4b57541dae4ea733223)]:
  - @tenphi/docs@0.24.0

## 0.23.0

### Patch Changes

- Updated dependencies [[`66fd40a`](https://github.com/tenphi/cookbook/commit/66fd40a14b99a870c55b8dcfb30061dfccb42c56)]:
  - @tenphi/docs@0.23.0

## 0.22.1

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.22.1

## 0.22.0

### Patch Changes

- Updated dependencies [[`a211d15`](https://github.com/tenphi/cookbook/commit/a211d15ccb61442e58459205637a1ad3eb8e1c33), [`a211d15`](https://github.com/tenphi/cookbook/commit/a211d15ccb61442e58459205637a1ad3eb8e1c33)]:
  - @tenphi/docs@0.22.0

## 0.21.4

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.21.4

## 0.21.3

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.21.3

## 0.21.2

### Patch Changes

- Updated dependencies [[`00f14de`](https://github.com/tenphi/cookbook/commit/00f14de30338ccd77f64df6c67f6142731fcfdbb)]:
  - @tenphi/docs@0.21.2

## 0.21.1

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.21.1

## 0.21.0

### Patch Changes

- Updated dependencies [[`338a8f5`](https://github.com/tenphi/cookbook/commit/338a8f56c4051bb9988fea9737b3de1df0ec5aaa), [`299fa57`](https://github.com/tenphi/cookbook/commit/299fa572c5e12a336306b21813c922316050cbd2)]:
  - @tenphi/docs@0.21.0

## 0.20.5

### Patch Changes

- Updated dependencies [[`367bed1`](https://github.com/tenphi/cookbook/commit/367bed14194acfbf724bca500eb93af8f6bca793)]:
  - @tenphi/docs@0.20.5

## 0.20.4

### Patch Changes

- Updated dependencies [[`c032992`](https://github.com/tenphi/cookbook/commit/c032992d34027ae05949be9e9a173b88c4241e04)]:
  - @tenphi/docs@0.20.4

## 0.20.3

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.20.3

## 0.20.2

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.20.2

## 0.20.1

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.20.1

## 0.20.0

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.20.0

## 0.19.2

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.19.2

## 0.19.1

### Patch Changes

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

- Updated dependencies [[`3f65be3`](https://github.com/tenphi/cookbook/commit/3f65be36efa0db2125bfa2af7646d218d80e0016)]:
  - @tenphi/docs@0.17.1

## 0.17.0

### Minor Changes

- [#75](https://github.com/tenphi/cookbook/pull/75) [`f4f5f13`](https://github.com/tenphi/cookbook/commit/f4f5f132e83e6e5c60dedd91a5e7dcfc4a0673ac) Thanks [@tenphi](https://github.com/tenphi)! - Generate project instructions for coding agents and publish a documentation index and sitemap-aware robots file with static Cookbook sites. Add a guide for agent-assisted setup and checking deployed documentation.

- [#76](https://github.com/tenphi/cookbook/pull/76) [`c4589b8`](https://github.com/tenphi/cookbook/commit/c4589b824ff6404863d30f388e8f56a9c6b86a19) Thanks [@tenphi](https://github.com/tenphi)! - Add static OpenAPI reference pages, documentation version navigation, Starlight plugin forwarding, and Netlify, Cloudflare Pages, and Vercel creator presets. Require Node.js 22.19 or newer and deploy the Cookbook reference site from its release tag.
  Upgrade Starlight to 0.42.4 and add agent skills for Starlight upgrades in Cookbook and Cookbook upgrades in generated sites.

### Patch Changes

- Updated dependencies [[`f4f5f13`](https://github.com/tenphi/cookbook/commit/f4f5f132e83e6e5c60dedd91a5e7dcfc4a0673ac), [`c4589b8`](https://github.com/tenphi/cookbook/commit/c4589b824ff6404863d30f388e8f56a9c6b86a19), [`09d7152`](https://github.com/tenphi/cookbook/commit/09d7152c8bfffba01d76bf28f51b7bac047b3941), [`0af1bdc`](https://github.com/tenphi/cookbook/commit/0af1bdc295671d4384736ae8c4f0cd056614c416)]:
  - @tenphi/docs@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies [[`7696043`](https://github.com/tenphi/cookbook/commit/76960432f481be38fb67e1669196dc6b8ef2efe0), [`66a8aa2`](https://github.com/tenphi/cookbook/commit/66a8aa2d4b2d8be916a5a5bb13fed0e54d18638c), [`037160c`](https://github.com/tenphi/cookbook/commit/037160cd9093911b6b58cb2dcb95aba2c5ca060a), [`7caaa59`](https://github.com/tenphi/cookbook/commit/7caaa597fdc37d4f6616c25cbc0e11299949954b), [`db5339d`](https://github.com/tenphi/cookbook/commit/db5339d7298df9b8912003ff5ff96398c7692033)]:
  - @tenphi/docs@0.16.0

## 0.15.0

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

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.12.0

## 0.11.3

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.11.3

## 0.11.2

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.11.2

## 0.11.1

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.11.1

## 0.11.0

### Patch Changes

- Updated dependencies [[`66ab10c`](https://github.com/tenphi/cookbook/commit/66ab10cafc33d846a3f1fc46d04f0034223209af)]:
  - @tenphi/docs@0.11.0

## 0.10.2

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.10.2

## 0.10.1

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.10.1

## 0.10.0

### Patch Changes

- Updated dependencies [[`0df2ffb`](https://github.com/tenphi/cookbook/commit/0df2ffb0df205f5e6ca190b7d8105fdf912272ea)]:
  - @tenphi/docs@0.10.0

## 0.9.6

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.9.6

## 0.9.5

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.9.5

## 0.9.4

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.9.4

## 0.9.3

### Patch Changes

- Updated dependencies [[`be10cd5`](https://github.com/tenphi/cookbook/commit/be10cd58ab001a45afd87f5fd67a34f274cd00a5)]:
  - @tenphi/docs@0.9.3

## 0.9.2

### Patch Changes

- Updated dependencies [[`9362386`](https://github.com/tenphi/cookbook/commit/9362386506c472954f51d42f4045b1c5ee6324a6)]:
  - @tenphi/docs@0.9.2

## 0.9.1

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.9.1

## 0.9.0

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.9.0

## 0.8.0

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.8.0

## 0.7.0

### Patch Changes

- Updated dependencies [[`318863a`](https://github.com/tenphi/cookbook/commit/318863af129665428fbee927001badf1c8745c1a)]:
  - @tenphi/docs@0.7.0

## 0.6.1

### Patch Changes

- Updated dependencies [[`8e60ef9`](https://github.com/tenphi/cookbook/commit/8e60ef998824ab97902c3fcd45c04f8937c06a53)]:
  - @tenphi/docs@0.6.1

## 0.6.0

### Patch Changes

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

### Patch Changes

- Updated dependencies [[`27bf290`](https://github.com/tenphi/cookbook/commit/27bf290dfaa178e416ec990816ec79839760d390)]:
  - @tenphi/docs@0.4.0

## 0.3.0

### Patch Changes

- Updated dependencies [[`9ea4169`](https://github.com/tenphi/cookbook/commit/9ea4169c27e2c279a21c7563858359aadbaedd2b)]:
  - @tenphi/docs@0.3.0

## 0.2.1

### Patch Changes

- Updated dependencies []:
  - @tenphi/docs@0.2.1

## 0.2.0

### Patch Changes

- Updated dependencies [[`f8438de`](https://github.com/tenphi/cookbook/commit/f8438de111c229b49910528a83f0bfe729e9a777)]:
  - @tenphi/docs@0.2.0

## 0.1.1

### Patch Changes

- Updated dependencies [[`aae3c5e`](https://github.com/tenphi/cookbook/commit/aae3c5e579749ab5ab190408c601ff339e92db6c), [`e67224e`](https://github.com/tenphi/cookbook/commit/e67224e3cc3822cd3e590a34be31bdd66cd8f778)]:
  - @tenphi/docs@0.1.1
