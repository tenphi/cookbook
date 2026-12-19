---
title: Custom components
description: Style your Astro and MDX components with Tasty and validate their tokens and parts.
---

Use this guide when you need markup beyond Cookbook's built-in surfaces. For
ordinary visual changes, start with the [theme guide](./theme-and-components.md)
and the [component styles](./component-styles.md) reference.

## Styling exports

Import styling tools from `@tenphi/cookbook/styling`. They use the same Tasty
runtime as Cookbook, with its semantic colors, typography presets, units, and
responsive states. The renderer package also exposes them from
`@tenphi/renderer/styling`.

| Export                   | Purpose                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------- |
| `defineComponent`        | Create a named Tasty component with its `theme.customStyles[name]` overrides.      |
| `extendComponent`        | Extend an existing Tasty component with a new name and its own theme overrides.    |
| `Button`                 | Shared button foundation used by Cookbook controls and custom button components.   |
| `tasty`                  | Use Tasty directly without binding a component to `theme.customStyles`.            |
| `useGlobalStyles`        | Collect a global Tasty style tree while rendering a page.                          |
| `resolveComponentStyles` | Merge `theme.customStyles[name]` into a complete base style tree for global rules. |
| `mergeStyles`            | Compose your own base styles with Tasty's deep-merge semantics.                    |
| `Styles`                 | TypeScript type for a Tasty style object.                                          |

Cookbook supplies the React renderer and extracts these styles into its static
CSS, so no other Tasty dependency or Astro integration is needed. Keep styled
components on the server; see
[Keep styling on the server](./customization-rules.md#keep-styling-on-the-server).
Set shared tokens, presets, and states in
`docs.config.ts` before rendering. Import the styling entry point in component
modules; configuration files should import `defineDocsConfig()` from
`@tenphi/cookbook/config`.

## Define a named component

For a component used by your pages, give its root a name and define its parts
inside the same style object:

```ts
// docs/components/StatusBadge.ts
import { defineComponent } from "@tenphi/cookbook/styling";

export const StatusBadge = defineComponent("StatusBadge", {
  as: "span",
  styles: {
    display: "inline-flex",
    padding: "0.5x 1x",
    radius: "1r",
    fill: "#surface-2",
    color: "#text",
    preset: "small",
    Label: { $: "> strong", preset: "strong" },
  },
});
```

A local MDX page in `docs/` imports it with a path relative to the page:

```mdx
import { StatusBadge } from "./components/StatusBadge";

<StatusBadge>
  <strong>Stable</strong>
</StatusBadge>
```

This works when the content lives outside the site's folder too, as in a site
created with `--source`: Cookbook resolves `@tenphi/cookbook` from the site. A
component module that imports another package finds it from its own folder, so
install that package there or in a folder above it, such as the repository root.

A site can change just one part in `docs.config.ts`:

```ts
theme: {
  customStyles: {
    StatusBadge: { Label: { color: "#accent-text" } },
  },
}
```

`theme.customStyles` supplies a partial style object. `defineComponent()`
merges it with the base styles while rendering on the server. Document the
root name and every named part when sharing a custom component.

`defineComponent(name, options)` accepts Tasty factory options and a name for
`theme.customStyles[name]`. It merges the configured partial style object before
creating the component, retaining the other base properties and responsive
states. Tasty options such as `elements`, `variants`, `styleProps`, `modProps`,
and `tokenProps` keep their behavior and inferred types, including generated
subcomponents such as `Component.Label`.
Configured styles become the component's defaults; variants and styles passed
at render time follow Tasty's usual precedence.

Use `defineComponent` when authoring a component that should support
`theme.customStyles`. Use `tasty` directly for ordinary Tasty creation or composition
that does not need a configuration name. To define a named component around
an existing React component that forwards `className`, pass it as `as` in the options. Tasty attaches its generated classes for extracted CSS. Use `data-element` identities
and named sub-elements for owned anatomy, and modifiers/state maps for variants.
Root selectors may keep stable classes, such as `.project-note`, or use
`data-component`; avoid classes for sub-elements and modifiers.

## Extend a component

Use `extendComponent(name, base, options)` to inherit an existing Tasty
component's styles, props, variants, and compound parts:

```ts
import { Button, extendComponent } from "@tenphi/cookbook/styling";

export const ProjectButton = extendComponent("ProjectButton", Button, {
  type: "button",
  styles: {
    padding: "1x 2x",
    radius: "1r",
    fill: {
      "": "#surface-2",
      ":hover": "#surface-2-hover",
      "@pressed": "#surface-2-pressed",
    },
  },
});

export const CompactButton = extendComponent("CompactButton", ProjectButton, {
  styles: { padding: "0.5x 1x" },
});
```

`theme.styles.Button` customizes the shared foundation, including Cookbook's
search and mobile-menu buttons. `theme.customStyles.ProjectButton` and
`CompactButton` customize each derived component independently. This example
adds a hover fill to both descendants.

The merge order is the base component's configured styles and selected variant,
the extension's styles, its named theme override, and styles passed while
rendering. Tasty merges named sub-elements and state maps using its usual
[extending and replacing rules](https://tasty.style/docs/dsl#extending-vs-replacing-state-maps).
Changing a descendant never mutates its base or siblings. If a base defines
parts with `elements`, such as `DemoBadge.Label` in
[Register units and recipes](./theme-and-components.md#register-units-and-recipes),
a component extended from it exposes the same parts.

Extension options accept styles and default values for existing props. Define
new `elements`, `variants`, `styleProps`, `modProps`, `tokenProps`, or an `as`
type on the original factory; Tasty's wrapping API does not install new factory
settings. Existing required props remain required in the derived component's
type. To compose reusable style fragments without a component base, use
`mergeStyles(baseStyles, extensionStyles)`; a shallow spread replaces entire
nested sub-elements and state maps.

## Global style trees

For markup you do not render through a Tasty component, call
`useGlobalStyles()` during rendering. For example, this Astro component
supports root styles and a `Label` sub-element through `theme.customStyles.ProjectNote`:

```astro
---
import {
  resolveComponentStyles,
  useGlobalStyles,
} from "@tenphi/cookbook/styling";

useGlobalStyles(
  ".project-note",
  resolveComponentStyles("ProjectNote", {
    padding: "2x",
    fill: "#surface-2",
    Label: { $: "> strong", color: "#text", preset: "strong" },
  }),
);
---

<aside class="project-note"><strong>Note</strong><slot /></aside>
```

`defineComponent`, `extendComponent`, and `resolveComponentStyles` read the same `theme.customStyles`
configuration; user configuration contains only the properties to change. Each custom style name must match a call to one of these helpers.

## Replace built-in markup

When the built-in markup does not fit, replace an Astro component through
`components.overrides`; see the [list of override names](./configuration.md#components).
An override owns its markup and behavior. For ordinary branding, configure
[`site.logo`](./theme-and-components.md#logo-and-favicon) instead.

For example, to put your own logo and title in one home link, create
`docs/components/site-title.ts`:

```ts
import { defineComponent } from "@tenphi/cookbook/styling";

export const SiteTitleRoot = defineComponent("ProjectSiteTitle", {
  as: "a",
  styles: {
    display: "flex",
    alignItems: "center",
    gap: "1x",
    inlineSize: "min 0",
    color: "#text",
    preset: { "": "h4 / strong", "!@md": "h5 / strong" },
    textDecoration: "none",
    Logo: {
      $: "> svg",
      display: "block",
      flexShrink: "0",
      inlineSize: { "": "2rem", "!@md": "1.75rem" },
      blockSize: { "": "2rem", "!@md": "1.75rem" },
      color: "#accent-text",
    },
    Label: {
      $: "> span",
      inlineSize: "min 0",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
  },
});
```

Then create `docs/components/SiteTitle.astro`, using an SVG whose paths use
`currentColor` to follow the semantic accent color:

```astro
---
import ProjectLogo from "../../public/logo.svg";
import { SiteTitleRoot } from "./site-title.js";

const { siteTitle, siteTitleHref } = Astro.locals.cookbookRoute;
---

<SiteTitleRoot href={siteTitleHref}>
  <ProjectLogo aria-hidden="true" focusable="false" />
  <span translate="no">{siteTitle}</span>
</SiteTitleRoot>
```

Register the replacement in `docs.config.ts` and disable the shared mark.
A `SiteTitle` override affects the header; `site.logo` covers ordinary branding
shared with the drawer. For custom drawer markup, override `Sidebar`.
The custom component supports root styles plus its complete list of named
sub-elements: `Logo` and `Label`.

```ts
site: { logo: false },
components: {
  overrides: {
    SiteTitle: "./docs/components/SiteTitle.astro"
  }
},
theme: {
  customStyles: {
    ProjectSiteTitle: { Logo: { color: "#text" } }
  }
}
```

## Linting custom styles

`@tenphi/cookbook/eslint-plugin` re-exports the Tasty ESLint plugin together with
Cookbook's `validationConfig`. The renderer offers the same exports from
`@tenphi/renderer/eslint-plugin`. Keep style definitions in `.js`, `.mjs`,
`.ts`, or `.tsx` modules, as in the site title example above; styles in
`.astro` files are not linted.

Create `tasty.config.ts` at your project root:

```ts
export default {
  extends: "@tenphi/cookbook",
};
```

When your theme adds palette colors, tokens, or other names, build this file
from the theme instead; see [Custom theme names](#custom-theme-names).
Renderer-only consumers can use `extends: "@tenphi/renderer"`.
The preset registers both Cookbook styling import paths, its built-in tokens,
units, responsive states, and typography presets. It also describes
`defineComponent`, `extendComponent`, and `resolveComponentStyles`, so their inline
style objects, variants, and named sub-elements receive the same checks as
`tasty()` calls. The upstream plugin recognizes `mergeStyles` directly: its first
argument is a base style object, and later arguments are partial overrides that
may omit default state values and retain the safeguards against fixes that replace
base styles.

### ESLint

Install ESLint:

```sh
pnpm add -D eslint
```

ESLint's own parser reads style modules in `.js` or `.mjs` files. Add the
plugin to `eslint.config.mjs`:

```js
import tasty from "@tenphi/cookbook/eslint-plugin";

export default [{ ...tasty.configs.recommended, files: ["**/*.{js,mjs}"] }];
```

To lint `.ts` or `.tsx` modules, ESLint needs `@typescript-eslint/parser`. It
supports TypeScript below 6.1, so it fails in sites from the project creator,
which use TypeScript 7. There, keep style modules in `.js` or `.mjs` files, use
[oxlint](#oxlint), which parses TypeScript itself, or install TypeScript 6 for
the project. With TypeScript below 6.1, install the parser
(`pnpm add -D @typescript-eslint/parser`) and add an entry for those files:

```js
import parser from "@typescript-eslint/parser";
import tasty from "@tenphi/cookbook/eslint-plugin";

export default [
  {
    ...tasty.configs.recommended,
    files: ["**/*.{ts,tsx}"],
    languageOptions: { parser },
  },
];
```

Run `pnpm exec eslint docs/components --max-warnings 0`. Use
`tasty.configs.strict` for additional checks, including custom property names and
runtime style values. The named `recommended` and `strict` exports contain rule
maps for configurations that register the plugin themselves.

### oxlint

Install oxlint:

```sh
pnpm add -D oxlint
```

Create `oxlint.config.mjs` using its JavaScript plugin support:

```js
import { recommended } from "@tenphi/cookbook/eslint-plugin";

export default {
  jsPlugins: [{ name: "tasty", specifier: "@tenphi/cookbook/eslint-plugin" }],
  rules: recommended,
};
```

Run `pnpm exec oxlint --config oxlint.config.mjs docs/components --deny-warnings`.
The `tasty` alias keeps rule names such as `tasty/known-property` consistent with
ESLint. Import `strict` instead of `recommended` to enable the stricter rule map.
Both presets are tested with oxlint 1.83.0; JavaScript plugin support is experimental.

### Custom theme names

Add names introduced by your `docs.config.ts` theme to the validation config.
For example, after defining `theme.tokens["$project-gap"]`, `theme.states["@project-wide"]`,
and `theme.presets["project-title"]`:

```ts
import type { TastyValidationConfig } from "@tenphi/cookbook/eslint-plugin";

export default {
  extends: "@tenphi/cookbook",
  tokens: ["$project-gap"],
  states: ["@project-wide"],
  presets: ["project-title"],
} satisfies TastyValidationConfig;
```

`extends` merges and deduplicates these arrays with the inherited configuration,
so list only your additions. It also inherits the styling helper signatures;
entries you add to `styleFunctions` override inherited signatures by function name.

To keep the list in sync with the theme automatically, build the validation
configuration from `docs.config.ts` instead:

```ts
// tasty.config.ts
import { createValidationConfig } from "@tenphi/cookbook/eslint-plugin";
import docs from "./docs.config";

export default createValidationConfig(docs.theme);
```

`createValidationConfig(theme)` adds the theme's tokens, palette colors (as
`#name` tokens), units, states, presets, and recipes to Cookbook's built-in
vocabulary.

The exported `validationConfig` object remains available for programmatic use.
The entry point also exports the upstream `StyleFunctionConfig` and
`ResolvedConfig` types for shared lint configurations. Additional imported
helpers can be registered in `styleFunctions`; use `partial: true` for helpers
that merge overrides into existing styles.
