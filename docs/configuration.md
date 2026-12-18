---
title: Configuration reference
description: Configure site metadata, head elements, content, navigation, Markdown, search, theme, and build validation.
sidebar:
  order: 4
---

Use `defineDocsConfig()` in `docs.config.ts` for type inference and immediate
validation:

```ts
import { defineDocsConfig } from "@tenphi/cookbook/config";

export default defineDocsConfig({
  site: { title: "Example" },
  content: { sources: [{ file: "README.md", route: "/" }] },
});
```

Cookbook validates the configuration when it loads. Unknown top-level and
section keys are errors. Start with a complete [theme recipe](./recipes.md)
or [working example](./examples.md); this page documents every option.

| Key                        | Purpose                                                       |
| -------------------------- | ------------------------------------------------------------- |
| `root`                     | [Project root](#project-resolution-and-presets) for content   |
| `site`                     | [Title, URL, versions, logo, icons, header links](#site), SEO |
| `head`                     | [Extra `<head>` elements](#head) on every page                |
| `editLink`, `lastUpdated`  | [Edit links and timestamps](#edit-links-and-timestamps)       |
| `tableOfContents`          | [On-page contents](#table-of-contents) defaults               |
| `locales`, `defaultLocale` | [Languages](#languages)                                       |
| `translations`             | [Interface messages](#translations)                           |
| `redirects`                | [Old routes](#redirects)                                      |
| `content`                  | [Content sources](#content) and link handling                 |
| `navigation`               | [Tabs, sidebars, and groups](#navigation)                     |
| `theme`                    | [Colors, fonts, tokens, presets, and styles](#theme)          |
| `markdown`                 | [Raw HTML and badge handling](#markdown)                      |
| `search`                   | [Pagefind search](#search)                                    |
| `components`               | [Astro component overrides](#components)                      |
| `build`                    | [Validation strictness and limits](#build)                    |

Page-level settings live in each page's frontmatter; see
[page frontmatter](#page-frontmatter).

## Project resolution and presets

`cookbook()` and CLI commands discover the same configuration file:
`docs.config.ts`, `.mts`, `.js`, or `.mjs`, in that order. Set `root` to a
directory relative to this file to change where content, local assets, and
`cookbook.lock.json` live. For a nonstandard location, use
`cookbook({ configFile: "./config/manual.ts" })` and
`cookbook doctor --config ./config/manual.ts`. Because `root` resolves from the
configuration file's directory, that file needs `root: ".."` to keep reading
`README.md` and `docs/` from the app directory. `--root` chooses the CLI's
project directory. An inline integration `config` object skips discovery and
resolves its `root` relative to `cookbook({ root })`, or to the Astro project
root when that is not set; `configFile: false` disables discovery.

Use `mergeDocsConfig(preset, overrides)` to compose shared configuration. Objects
merge recursively and arrays replace. Each `theme.brand`, `theme.palette` role,
`theme.fonts` role, `site.logo`, and `site.seo.image` replaces its previous
definition, so switching a font role from Google to local files takes one
override. Tasty styles preserve default values when adding conditional
overrides. Neither input is mutated. See
[shared themes](./recipes.md#share-configuration-and-themes).

## Site

```ts
site: {
  title: "Example Project",
  version: "1.2.3",
  description: "Documentation for Example Project",
  url: "https://docs.example.com",
  repository: "https://github.com/example/project",
  favicon: "./assets/brand.svg"
}
```

`version` is the documented package version shown beside the site title. A site
with one locked npm package source infers its version automatically; set this
field for local or multi-package documentation. Read it from the package
manifest when possible so it remains current. `url` configures Astro's canonical
site origin and sitemap metadata. If Astro also declares `site`, the values must
match. It also lets Cookbook put absolute page URLs in `llms.txt` and a sitemap
pointer in the origin-root `robots.txt`. `repository` adds a source link to the
header.

For multiple documentation versions, set `site.versions` and mount content at
each version root. The header then shows a version selector. It links to the
same route in another version when that page exists and falls back to the
other version's root when it does not:

```ts
site: {
  versions: [
    { label: "Latest", routeBase: "/" },
    { label: "v1", routeBase: "/v1" },
  ],
},
content: {
  sources: [
    { file: "README.md", route: "/" },
    { glob: "docs/**/*.md", base: "docs" },
    { file: "versions/v1/README.md", routeBase: "/v1", route: "/" },
    { glob: "versions/v1/docs/**/*.md", base: "versions/v1/docs", routeBase: "/v1" },
  ],
},
```

`site.versions` needs at least two entries. Each `routeBase` must have a
non-draft home page (a localized home also qualifies), and version roots must
be distinct. A single-version site can continue using `site.version` for a
simple label. Set `index: false` on a version to keep it out of search engines;
see [publishing metadata](./publishing.md#versions-locales-and-canonical-urls).

`site.seo` controls title templates, social preview images, indexing,
breadcrumbs, and page Markdown downloads. See
[publishing metadata](./publishing.md) for every field.

### Site logo

`site.logo` accepts a local image path, `false` to hide the mark, or an object
with `src` (one image) or `light` and `dark` (appearance variants). Optional
`alt`, `decorative`, `href`, `width`, and `height` control accessible text,
destination, and intrinsic sizing. It applies to the header and mobile drawer.
See the [logo guide](./theme-and-components.md#logo-and-favicon).
The logo and favicon are independent.

### Header links

Configure the top bar with `site.headerLinks`. Links appear beside search on
larger screens and in a More popover below 50rem. The desktop header supports
primary buttons; More uses a compact, left-aligned list of uniform navigation
links. Omit the array (or use `[]`) to hide More.

```ts
site: {
  headerLinks: [
    {
      label: "Changelog",
      link: "https://example.com/changelog",
      newTab: true,
    },
    { label: "Get started", link: "/getting-started", variant: "primary" },
  ],
},
```

Each entry requires a non-empty `label` and a `link` (an HTTP(S) URL,
root-relative route, or fragment). Cookbook prefixes root-relative links with
the Astro base. `variant` is `default` or `primary` and applies on desktop;
`newTab` defaults to false
and adds safe new-window attributes when enabled. Customize the complete
button and popover style tree through `theme.styles.HeaderLinks`.

### Site icons

Cookbook ships its book mark as the default favicon. Set `site.favicon` to a
local SVG, PNG, JPEG, WebP, AVIF, or GIF when the documentation should use the
project's own artwork:

```ts
site: {
  title: "Example Project",
  favicon: {
    source: "./assets/brand.svg",
    background: "#315efb"
  }
}
```

Paths are resolved from the project root. The string shorthand sets only the
source, as in `favicon: "./assets/brand.svg"`. `background` controls the opaque
canvas used for the Apple touch icon and maskable application icons; it defaults
to Cookbook blue.

At development and build time, Cookbook creates a scalable favicon when the
source is SVG, a 32×32 PNG fallback, a 180×180 Apple touch icon, 192×192 and
512×512 application icons, safe-zone maskable variants, and a web app manifest.
It also emits modern `rel="icon"`, `rel="apple-touch-icon"`, and
`rel="manifest"` links plus light and dark `theme-color` metadata. Generated
files live under `/_cookbook/icons/`, respect Astro's `base`, and do not modify
the project's `public/` directory. The maskable variants render the source artwork
at 80% of the canvas on the configured opaque background.

These outputs follow current browser guidance for
[multiple icon formats and sizes](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Define_app_icons),
[manifest icon purposes](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/icons),
and the
[180×180 Apple touch icon](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/ConfiguringWebApplications/ConfiguringWebApplications.html).

## Head

Add custom elements to every page's `<head>` with the `head` array. This is the
preferred configuration for analytics scripts and other remote resources:

```ts
head: [
  {
    tag: "script",
    attrs: {
      defer: true,
      src: "https://analytics.example.com/script.js",
      "data-website-id": "YOUR-WEBSITE-ID",
    },
  },
],
```

Each entry accepts a `tag`, optional string or boolean `attrs`, and optional
string `content`. Cookbook renders these entries directly as HTML elements;
they do not pass through Astro's script or style processing. Use a `Head`
component override when a local asset needs Astro processing.

## Edit links and timestamps

Enable edit links and Git timestamps for the page footer:

```ts
editLink: {
  baseUrl: "https://github.com/example/project/edit/main/"
},
lastUpdated: true,
```

Cookbook joins `editLink.baseUrl` with each page's source path relative to the
Cookbook `root`, or to the source's own `root` when it lies outside. If `root`
is not the repository root, include the subdirectory in `baseUrl`. Set
`editUrl: false` or `lastUpdated: false` in a page's frontmatter to opt that
page out; a string `editUrl` or date-valued `lastUpdated` overrides the
generated value. Package pages come from an npm artifact rather than your
repository, so they show an edit link only when their own frontmatter sets
`editUrl`, and a timestamp only when their materialized file has Git history or
the page supplies one explicitly.

## Page frontmatter

Pages accept these frontmatter fields:

| Field             | Purpose                                                                                           |
| ----------------- | ------------------------------------------------------------------------------------------------- |
| `title`           | Page title; defaults to the source declaration's title, then the first `#` heading, then the file |
| `description`     | Meta description and `llms.txt` summary                                                           |
| `slug`            | Route relative to the source's `routeBase`; see [content sources](./content-sources.md)           |
| `aliases`         | Old routes that redirect to this page; see [redirects](#redirects)                                |
| `draft`           | Publish at its URL but omit from discovery; see [draft pages](#draft-pages)                       |
| `sidebar`         | `false`, or `label`, `order`, `group`, and `badge` for generated sidebars                         |
| `tableOfContents` | `false`, or `mobile`, `minHeadingLevel`, and `maxHeadingLevel`                                    |
| `template`        | `doc` (default) or `splash` for a wide layout without sidebars                                    |
| `hero`            | `title`, `tagline`, `image`, and `actions` for a page hero                                        |
| `banner`          | `content` for a notice above the page                                                             |
| `prev`, `next`    | `false` to hide, a route, or `{ link, label }` to replace the pagination link                     |
| `editUrl`         | `false` or an explicit edit URL                                                                   |
| `lastUpdated`     | `false` or an explicit date                                                                       |
| `pagefind`        | `false` to omit the page from search                                                              |
| `head`            | Extra `<head>` entries for this page, in the same shape as [`head`](#head)                        |
| `seo`             | Page title, image, canonical, indexing, and breadcrumbs; see [publishing](./publishing.md)        |

For example:

```yaml
tableOfContents:
  minHeadingLevel: 2
  maxHeadingLevel: 4
banner:
  content: This API is experimental.
hero:
  image:
    file: ./assets/product.svg
sidebar:
  label: Quick start
  order: 1
  group: Guides
  badge: NEW
```

`template: splash` uses a wider layout without sidebars by default. Set
`tableOfContents` in that page's frontmatter to show its contents list.

Set `sidebar: false` to omit a page from generated sidebars. `label`, `order`,
`group`, and `badge` affect both the default sidebar and autogenerated navigation
directories. A badge is plain text and also appears when a navigation item links
to the page, unless that item overrides it. Relative hero images are validated,
content-hashed, and copied with the page's other local assets; see
[hero images](./authoring.mdx#hero-images).

Set `pagefind: false` to omit an individual published page from search while
keeping its normal route and navigation. A draft is excluded from search
regardless of `pagefind`.

Unrecognized frontmatter is preserved as graph entry `metadata`, outside the
renderer frontmatter. Use `content.frontmatter: "reject"` to reject unrelated
fields, or validate custom fields with a
[frontmatter schema](./plugins.md#custom-frontmatter).

### Draft pages

Set `draft: true` to publish a page for review at its normal URL. Drafts remain
available in development and production, and authored links to them are valid.
They are excluded from automatic navigation, pagination, search, sitemaps, and
`llms.txt`, and receive `noindex` metadata. Removing `draft` makes the page
discoverable on the next build. A draft URL is public; this is not access control.

## Table of contents

Desktop pages show an on-page table of contents for heading levels 2 and 3.
Set site-wide defaults with the top-level `tableOfContents` key:

```ts
tableOfContents: { mobile: true, minHeadingLevel: 2, maxHeadingLevel: 3 }
```

`mobile: true` adds a compact contents disclosure below the header on smaller
screens; it defaults to `false`. Heading levels accept 1 through 6. A page's
`tableOfContents` frontmatter replaces the heading levels: levels it leaves out
use 2 and 3, while `mobile` falls back to this setting. `false` on a page hides
both lists; `false` here hides them on pages without their own
`tableOfContents`. See [on-page navigation](./authoring.mdx#on-page-navigation).

## Languages

Configure Cookbook's multilingual routing and language picker:

```ts
locales: {
  root: { label: "English", lang: "en" },
  fr: { label: "Français", lang: "fr" },
  ar: { label: "العربية", lang: "ar", dir: "rtl" }
},
defaultLocale: "root",
```

Locale keys other than `root` are URL prefixes. A source routed to `/fr/guide`
is the French counterpart of `/guide`. Navigation and pagination include the
current locale's published routes. Locale prefixes are added once, after the
site's deployment base.

Cookbook does not create duplicate fallback pages. When the language picker
cannot find a translation, it links to the equivalent page in `defaultLocale`,
then an existing locale home or default-language home. The picker labels
cross-language fallbacks. Locales with no usable target are omitted. Header home
links use the same policy, so a missing `/fr/` never creates a broken home link.
Alternate-language metadata lists only existing published translations. Drafts
remain directly accessible but are excluded from locale discovery.

## Translations

Cookbook includes English and French interface messages. Other languages use
English for missing messages. Override messages by language code; regional codes fall back to the
base language and then English:

```ts
translations: {
  de: {
    appearance: "Darstellung",
    closeNavigation: "Navigation schließen",
    "navigation.Guide": "Anleitung",
  },
},
```

`navigation.<configured label>` translates tab, group, and labeled-link
labels, `site.headerLinks` labels, and explicitly configured sidebar badges.
Automatically generated links use the title from the translated page.
The supported keys below keep independent overrides, including similar labels:
`auto` controls contrast, while `themeSelect.auto` controls color scheme;
`search.label` labels the search control, while `pagefind.search` supplies the
search input prompt.

| Keys                                                                                                                | Controls or feedback                                                            |
| ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `copyPage`, `viewMarkdown`, `pageCopied`, `pageCopyError`                                                           | Page Markdown actions and copy status.                                          |
| `draftTitle`, `draftNotice`                                                                                         | Draft-page notice.                                                              |
| `searchError`                                                                                                       | Search loading failure.                                                         |
| `appearance`, `colorScheme`, `contrast`, `normalContrast`, `highContrast`, `auto`                                   | Appearance and contrast controls.                                               |
| `closeNavigation`, `primary`, `sections`, `chooseSection`                                                           | Primary and mobile navigation.                                                  |
| `headerLinks`, `more`, `closeMore`, `moreLinks`                                                                     | Header links and overflow menu.                                                 |
| `versions`, `documentationVersion`, `documentationVersions`, `version`                                              | Version selection and package labels.                                           |
| `home`, `generatedWith`, `viewSource`                                                                               | Home, footer credit and preview source.                                         |
| `copyCode`, `codeCopied`, `codeCopyError`                                                                           | Code copy action and status.                                                    |
| `exampleSources`, `previewWidth`, `fullWidth`, `resetPreview`, `openInPlayground`                                   | Example source tabs, width controls, reset button and playground link.          |
| `copyHeading`, `linkCopied`, `linkCopyError`                                                                        | Heading link action and status. Preserve `{heading}` in `copyHeading`.          |
| `sectionMoved`                                                                                                      | Note left where a [moved section](#redirects) used to be.                       |
| `notFound`, `notFoundDescription`, `fallback`                                                                       | Missing-page and language fallback messages.                                    |
| `sidebarNav.accessibleLabel`, `menuButton.accessibleLabel`                                                          | Sidebar navigation and menu accessible names.                                   |
| `tableOfContents.onThisPage`, `languageSelect.accessibleLabel`                                                      | Contents heading and language selector.                                         |
| `themeSelect.light`, `themeSelect.dark`, `themeSelect.auto`                                                         | Color-scheme options.                                                           |
| `search.label`, `search.ctrlKey`, `search.cancelLabel`, `search.devWarning`                                         | Search control, shortcut, close action and development notice.                  |
| `page.nextLink`, `page.previousLink`, `page.editLink`, `page.lastUpdated`, `page.skipToContent`                     | Pagination, edit/update labels and skip link.                                   |
| `pagefind.search`, `pagefind.clear_search`, `pagefind.zero_results`, `pagefind.many_results`, `pagefind.one_result` | Search input, clearing and result counts. Preserve `[COUNT]` in count messages. |

Custom component message keys are also preserved. Missing custom keys passed to
`Astro.locals.t(key)` return the key itself. Changing an override does not alter
other message keys, even when their default text is the same.

## Redirects

Map old routes to collected document routes:

```ts
redirects: { "/old-guide": "/getting-started" }
```

Pages can also declare `aliases: ["/old-guide"]` in frontmatter. Page aliases are
relative to the source mount. Cookbook rejects collisions, cycles, and missing
targets, collapses chains, and lets Astro emit static redirects. Internal links
using an alias are rewritten to the canonical route.

To move one section of a page that stays, map its old URL, fragment included,
to the section's new place:

```ts
redirects: {
  "/dsl#extending-vs-replacing-state-maps": "/states#change-one-state",
  "/dsl#custom-units": "/units",
}
```

A browser never sends the fragment to the server, so `/dsl` keeps a hidden note
at `#extending-vs-replacing-state-maps`. A reader who opens the old URL goes
straight to `/states#change-one-state`, and Back returns to the page before it.
Without JavaScript, the note appears with a link to the new section. The build
rewrites links to the old fragment, and
[`cookbook check-build`](./cli.md#check-the-built-site-and-deployment) checks that every note
reaches its page. Style the note with `theme.styles.MovedSection`.

The old page must exist and must no longer have a heading with that ID. The
destination can be a whole page, a heading's old ID or another moved section.
Cookbook reports a missing page or section and a cycle. To rename a section
without moving it, keep its old ID on the heading instead; see
[heading links](./authoring.mdx#heading-links).

## Content

```ts
content: {
  sources: [
    { file: "README.md", route: "/" },
    { glob: "docs/**/*.{md,mdx}", base: "docs" }
  ],
  allowOutsideRoot: false,
  localizeRepositoryLinks: false,
  frontmatter: "preserve"
}
```

See [Content sources](./content-sources.md) for every declaration and its route
rules, and [links and assets](./content-sources.md#links-and-assets) for
`localizeRepositoryLinks`.

## Navigation

Navigation can mix direct routes, nested groups, autogenerated directories,
and external links. `navigation` may be an array, as shorthand for
`navigation.items`. Groups are recursive and can be nested to any practical
depth. Use the object form to add an optional primary tab row above the
documentation shell:

```ts
navigation: {
  tabs: [
    {
      label: "Guides",
      link: "/",
      items: [
        "/",
        {
          label: "Build",
          items: [
            {
              label: "Frontend",
              items: [
                {
                  label: "Frameworks",
                  items: ["/react", "/vue"]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      label: "API",
      link: "/reference",
      items: [
        {
          label: "Reference",
          autogenerate: { directory: "/reference" }
        }
      ]
    },
    { label: "Playground", link: "https://example.com/playground" }
  ],
  items: [
    "/",
    {
      label: "Start here",
      items: ["/getting-started", "/configuration"]
    },
    {
      label: "Reference",
      autogenerate: { directory: "/reference" }
    }
  ]
}
```

Give a group an optional `link` to use its header as a parent page:

```ts
{
  label: "Charts",
  link: "/charts",
  items: [
    {
      label: "Chart types",
      link: "/charts/types",
      autogenerate: { directory: "/charts/types" }
    }
  ]
}
```

Group links must name existing root-relative page routes, without the deployment
base, a query, or a fragment. The parent page is omitted from its children if it
also appears in the manual list or autogenerated directory. It remains in
previous/next page navigation. A group with no remaining children becomes a
regular page link.

Every navigation item, including manual and autogenerated groups, accepts a
plain-text `badge`, such as `{ label: "Offline support", link: "/offline-support",
badge: "NEW" }`. Links inherit `sidebar.badge` from their page's frontmatter;
an explicit `badge` overrides it, and `badge: ""` hides it. Badges use brand-derived
accent colors and support partial customization through `theme.styles.Sidebar.Badge`.
See [Sidebar badges](./site-navigation.md#sidebar-badges) for examples.

Top-level sections stay flat; their linked headings navigate to their pages.
For nested groups, clicking an unselected header or its chevron selects the parent
page and opens its children, keeping them open if already expanded. Clicking the
selected parent toggles its children without reloading. Selecting and collapsing
an open, unselected group therefore takes two clicks. Enter and Space work too, while modified clicks and opening a link
in a new tab retain normal link behavior. Groups without a `link` only toggle.
Only the selected page is highlighted; its ancestors keep their normal styling.

Tabs are omitted when `tabs` is not set. Give a tab `items` to replace the
sidebar for that section. Those items also establish section membership, so a
tab can own routes that do not share its URL prefix. A tab stays active for
pages nested below its link; `/` matches only the home page. When multiple tabs
could match, an exact tab link wins, followed by the longest link prefix and
then sidebar membership. Tabs without `items` use the top-level `items`
fallback. Every internal route named anywhere in navigation must exist.

## Theme

```ts
theme: {
  brand: {
    from: "#2f5bff",
    contrast: { apca: [80, 95] }
  },
  palette: {
    surface: { tone: 98, saturation: 0.05 },
    text: {
      base: "surface",
      tone: 0,
      saturation: 0,
      contrast: { wcag: [7, 10] }
    },
    heading: {
      base: "surface",
      tone: [4, 0],
      saturation: 0,
      contrast: { wcag: [7, 10] }
    },
    "text-soft": {
      base: "surface",
      tone: [25, 10],
      saturation: 0.05,
      contrast: { wcag: [4.5, 7] }
    }
  },
  fonts: {
    body: "Inter",
    heading: { google: "Newsreader", weights: [400, 700] },
    code: {
      family: "Project Mono",
      files: [{ src: "/fonts/project-mono.woff2", weight: "100 900" }]
    }
  },
  tokens: {
    "$radius": "8px",
    "$card-radius": "16px",
    "$border-width": "0.5px",
    "$layout-width": "87.5rem",
    "$content-width": "58rem",
    "$sidebar-width": "17.5rem"
  },
  states: {},
  presets: {
    body: { boldFontWeight: 680 },
    heading: {
      fontWeight: 650,
      boldFontWeight: 740
    }
  },
  styles: {
    ThemeSelect: {
      Trigger: { border: "#border-strong" },
      Panel: { shadow: "0 1rem 3rem #shadow" }
    }
  },
  contrastLevel: "auto"
}
```

The default brand is `okhsl(266 68% 48%)`, a blue with 68% saturation.
Controls use an `8px` radius and cards use `16px`. Onest Variable is the default body
and heading family; JetBrains Mono Variable is used for code. `theme.fonts` loads Google
families by name or local files from `public/`. See
[Fonts and typography](./fonts-and-typography.md) for both flows.

The default layout is capped at `87.5rem` (1400px), with a `58rem` reading
column and a `17.5rem` sidebar. `brand.from` supplies the color seed, and
`theme.palette` supplies semantic Glaze roles that inherit its hue and
saturation unless a role has its own `from`. Glaze resolves light, dark, and
both high-contrast modes independently. A `theme.brand.contrast.apca` target
below 45 requires `unsafeContrast: true`. See
[Theme and components](./theme-and-components.md) for the color model, contrast
floors, and examples.

`theme.styles` is keyed by Cookbook UI surface name. A plain Tasty style object
contains only the properties to override; Cookbook deep-merges it into that
surface's complete base object internally. Unknown built-in names and sub-elements are rejected. Register custom
component names and their overrides in `theme.customStyles`. Structural Astro overrides under
`components.overrides` remain available when styling alone is insufficient.
`theme.states` registers additional Tasty state shorthands or replaces a
built-in alias; see the [state reference](./component-styles.md#states-in-style-maps)
for the built-in responsive, appearance, motion, and prose aliases.
`contrastLevel` accepts `"auto"` or a number from 0 to 100 and is forwarded to
Glaze's palette resolution.
The built-in documentation navigation surfaces are available as `Sidebar`,
`TopNavigation`, `TableOfContents`, `MobileMenuToggle`, and
`MobileNavigationTabs`; see
[Component styles](./component-styles.md#complete-component-anatomy) for their
complete sub-element lists.

The theme also accepts these fields, documented in their guides:

| Field              | Guide                                                                          |
| ------------------ | ------------------------------------------------------------------------------ |
| `glaze`            | [Glaze adaptation](./theme-and-components.md#configure-glaze-adaptation)       |
| `units`, `recipes` | [Units and recipes](./theme-and-components.md#register-units-and-recipes)      |
| `fontLoading`      | [Font loading and caching](./fonts-and-typography.md#font-loading-and-caching) |
| `customStyles`     | [Custom components](./custom-components.md)                                    |

`theme.palette.header` sets the translucent header's color declaration. It defaults
to `theme.palette.surface`; Glaze resolves it for light, dark, and both high
contrast modes. Adjust blur and other header styling via `theme.styles.HeaderFrame`.
`theme.palette.overlay` controls the drawer underlay color, defaulting to black
at 50% opacity in every scheme. The mobile drawer uses the Glaze shadow token and
a 120ms slide transition; customize these through `theme.styles.Sidebar`.

## Markdown

```ts
markdown: {
  stripLeadingBadges: true,
  rawHtml: "sanitize",
}
```

`stripLeadingBadges` removes badge-only paragraphs at the start of a page and
defaults to `true`. `rawHtml` accepts `"allow"`, `"sanitize"`, `"strip"`, or `"reject"`.
The default `sanitize` policy preserves safe elements, including `details`,
`summary`, tables, and inline emphasis, while removing executable markup,
event handlers, and presentational attributes. Links and images in sanitized
HTML pass through the content graph. `strip` removes HTML with a warning,
`allow` preserves trusted HTML, and `reject` reports a graph error. Markdown from
an untrusted package source, the default, is always sanitized even when the
global policy is `"allow"`, and package MDX requires an explicit `trust: "mdx"`
source declaration.

Configure renderer-level Markdown options such as custom remark or rehype
plugins and Shiki languages through Astro's top-level `markdown` configuration.
Cookbook preserves those settings while adding its own build-time transforms.

GFM column alignment (`:--`, `:-:`, `--:`) becomes a `data-align` modifier on
table cells. Restyle it with `@own(align=right)` and similar states in
`theme.styles.MarkdownTable.Cell`.

Cookbook preserves custom metadata and supports custom schemas. See
[extending Cookbook](./plugins.md) for Astro Markdown plugins, native GitHub
alerts, the content query API, and styling limits.

Cookbook renders fenced `mermaid` blocks as responsive, theme-aware SVG during
the static build. Flowcharts, state, sequence, class, and entity-relationship
diagrams are supported. Invalid or unsupported diagrams remain visible as
source code.

````markdown
```mermaid
flowchart TD
  accTitle: Proposal workflow
  accDescr: Evidence is inspected before proposals are decided and applied.
  inspect[Inspect evidence] --> seal[Seal proposals]
  seal --> decide[Decide eligible items]
  decide --> apply[Apply accepted items]
```
````

```mermaid
flowchart TD
  accTitle: Proposal workflow
  accDescr: Evidence is inspected before proposals are decided and applied.
  inspect[Inspect evidence] --> seal[Seal proposals]
  seal --> decide[Decide eligible items]
  decide --> apply[Apply accepted items]
```

## Search

```ts
search: {
  enabled: true,
},
```

Search is generated locally with Pagefind during a static build. Disable it
for hosts or fixtures that do not need an index. Readers can open the search
dialog with Ctrl+K (⌘+K on macOS), type a query, and close it with Escape.
Search loads its index when opened, so a development server shows a notice
instead of results. Build and preview the site to test actual results. See
[Search and navigation](./site-navigation.md) for the reader experience.

## Components

```ts
components: {
  overrides: {
    Header: "./src/components/Header.astro",
    Footer: "./src/components/Footer.astro"
  }
}
```

Component replacement is the advanced escape hatch. Prefer theme tokens and
named styles for visual changes that do not need new structure.

Cookbook uses these Astro component slots and rejects other names. A path
starting with `.` resolves from the Astro project directory, where
`astro.config` lives, and an absolute path is used as is. Any other value is
resolved as a package specifier from the app's dependencies, so write
`./src/Header.astro` rather than `src/Header.astro`. `cookbook doctor` checks
each path the same way:

| Area                    | Override names                                                                                                                                             |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Page shell              | `Head`, `PageFrame`, `Header`, `Footer`, `Sidebar`, `Hero`, `SiteTitle`                                                                                    |
| Navigation and controls | `Search`, `LanguageSelect`, `ThemeSelect`, `SocialIcons`, `MobileMenuToggle`, `MobileMenuFooter`, `MobileTableOfContents`, `TableOfContents`, `Pagination` |
| Content and metadata    | `MarkdownContent`, `DraftContentNotice`, `EditLink`, `LastUpdated`                                                                                         |

An override owns its markup and interaction behavior. Page overrides can read
the validated route and navigation data from `Astro.locals.cookbookRoute`;
see [Extending Cookbook](./plugins.md#read-the-content-graph). Use
[Custom components](./custom-components.md) for a complete site title example.

Cookbook uses its built-in footer by default, including the “Generated with
Cookbook” credit. Replace the complete footer with the `Footer` component path
shown above, or remove it with:

```ts
components: {
  overrides: {
    Footer: false,
  },
},
```

Replacing or disabling the footer removes its edit link, last-updated date,
Copy and Download Markdown controls, previous/next links, and credit.

## Build

```ts
build: {
  strict: true,
  ci: process.env.CI === "true",
  cacheDir: "",
  maxArtifactBytes: 25 * 1024 * 1024,
  maxUnpackedBytes: 100 * 1024 * 1024,
  maxFiles: 10_000,
  maxPathDepth: 24,
  maxAssetBytes: 20 * 1024 * 1024
}
```

`strict` (default `true`) makes missing internal links errors; set it to
`false` to report them as warnings. `ci` makes missing heading fragments errors
and defaults to `true` when `CI=true`.
Cookbook derives its public base path from Astro's top-level `base` setting so
routes and assets cannot drift between two configurations. Page URLs likewise
follow Astro's `trailingSlash` and `build.format`; see
[Deployment](./deployment.md#public-url-and-base-path). An empty `cacheDir`
uses `~/.cache/cookbook`; set an explicit path to relocate downloaded package
artifacts. The artifact, unpacked-size, file-count, and path-depth limits protect builds
from unexpected registry artifacts; raise them deliberately for a reviewed
package. `maxAssetBytes` also caps each local asset, OpenAPI document and
[code file](./authoring.mdx#code-from-files).
