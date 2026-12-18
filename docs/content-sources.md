---
title: Content sources
description: Collect local files, OpenAPI specs, and locked npm package documentation into one route graph.
sidebar:
  order: 3
---

Cookbook collects every source before it resolves links, so pages can link
across folders and source declarations in any order.

## Default sources

When `content.sources` is omitted, Cookbook includes these sources when they
exist:

```ts
[
  { file: "README.md", route: "/" },
  { glob: "docs/**/*.{md,mdx}", base: "docs" },
];
```

Glob sources skip files and directories whose names begin with `_` or `.`.
Explicit `content.sources` replace these defaults.

## Local files

Use a file declaration for a single document with an optional explicit route
or inferred metadata:

```ts
{
  file: "README.md",
  route: "/",
  title: "Product documentation",
  description: "Learn how to use the product."
}
```

Use a glob for a documentation tree:

```ts
{
  glob: ["docs/**/*.md", "docs/**/*.mdx"],
  base: "docs",
  routeBase: "/",
  exclude: ["docs/internal/**"]
}
```

`base` is removed from generated routes. `routeBase` is then prepended. A
directory `README.md` or `index.md` maps to the directory route; other pages
use extensionless routes.

| Source path          | `base` | `routeBase`  | Route                   |
| -------------------- | ------ | ------------ | ----------------------- |
| `README.md`          | —      | —            | `/`                     |
| `docs/setup.md`      | `docs` | —            | `/setup`                |
| `docs/api/index.md`  | `docs` | —            | `/api`                  |
| `docs/api/client.md` | `docs` | `/reference` | `/reference/api/client` |

Source paths resolve from the source's `root`, which defaults to the project
root. A file or glob match outside that source root is rejected unless
`content.allowOutsideRoot` is explicitly enabled. Prefer an explicit source
`root` when documenting another package; file and glob paths, links, assets and
[code files](./authoring.mdx#code-from-files) are confined to that declared source root, which may itself lie outside the
project root.

File sources accept `navigation: false` or a `{ label, order, group, badge }`
placement, used when the page's frontmatter has no `sidebar`. Glob sources
accept `navigation: false` to keep every matched page out of generated
sidebars.

## Source identities and repeated mounts

Every source can have an `id` containing letters, digits, underscores, and
hyphens. Without one, Cookbook uses `source-1`, `source-2`, and so on. Explicit
IDs are stable when declarations are reordered and must be unique.

```ts
content: {
  sources: [
    { id: "v1", root: "versions/v1", glob: "**/*.md", routeBase: "/v1" },
    { id: "v2", root: "versions/v2", glob: "**/*.md", routeBase: "/v2" },
  ],
}
```

The same files may appear in several mounts. Relative links prefer the current
source; an unambiguous page in another source can also resolve by file path.
Use `source:v2/guide.md` to select another mount explicitly. The path is relative
to that source's root, before `base` is removed from routes. Queries and heading
fragments are preserved.

A frontmatter `slug` is relative to `routeBase`, including when it begins with
`/`. For example, `slug: intro` under `/v2` creates `/v2/intro`. File sources also
accept `routeBase`, which prefixes their explicit `route`. Empty `sources: []`
means no sources, so the build fails with no pages; omit the property to use
the [default sources](#default-sources).

## OpenAPI references

Add a local OpenAPI 3.x JSON or YAML document to generate a searchable overview
and one page per operation:

```ts
content: {
  sources: [
    { file: "README.md", route: "/" },
    { openapi: "api/openapi.yaml", routeBase: "/api" },
  ],
}
```

`routeBase` defaults to `/api`, so the overview appears at `/api`. An operation with `operationId: getWidget`
appears at `/api/get-widget`. Without an operation ID, Cookbook derives a route
from its method and path. Operation IDs must create distinct routes. The pages
include parameters, request bodies, responses, examples, and the document's
schemas. Source links point back to the spec file. Use a navigation item such
as `{ label: "API", link: "/api", items: [{ label: "Operations", autogenerate: { directory: "/api" } }] }`
to show the operations in the sidebar.

The source must stay within its declared `root` unless
`content.allowOutsideRoot` is enabled. External `$ref` values require bundling
into one local document before the build. Cookbook checks the spec size against
`build.maxAssetBytes` and reports invalid or duplicate operation routes.
Generated pages are static references; they do not make requests to the API.

### Supported OpenAPI details

Cookbook renders the core OpenAPI 3.0/3.1 operation model:

- Operation parameters replace path parameters with the same **name and location**.
  The same name in `query` and `path` remains two parameters.
- Parameters and request/response media types render singular `example` values
  (including `false`, `0`, and `null`) and named `examples`. Local Example Object
  references resolve to their summaries, descriptions, and values. HTTP(S)
  `externalValue` examples are linked and never fetched by the build.
- Operations inherit document `security`. An explicit array replaces it;
  `security: []` declares anonymous access. Empty objects allow an anonymous
  alternative. Schemes within an object are required together; array entries
  are alternatives. Scheme details and required scopes appear on each page.
- Local JSON Pointer references support escaped names and reference chains.
  Reference-only cycles and unknown security schemes produce diagnostics.
  Recursive schema definitions remain visible as JSON references.

These follow the [OpenAPI parameter and security rules](https://spec.openapis.org/oas/v3.1.1.html#operation-object).
Cookbook is not a complete OpenAPI validator or an interactive API client.
Callbacks, webhooks, link execution, OAuth login flows, multipart editors,
request serialization, and interactive schema expansion are not implemented.
Schema JSON is displayed as authored; externally split specs must be bundled
first. Use an OpenAPI validator alongside `cookbook doctor` for specification
validation beyond the rendered feature set.

## npm package sources

Package sources read documentation from the actual npm artifact:

```ts
{
  package: "@scope/package@latest",
  include: ["README.md", "docs/**/*.md"],
  exclude: ["docs/internal/**"],
  index: "README.md",
  routeBase: "/"
}
```

Without `include`, Cookbook reads the package's `package.json` `cookbook.include`
patterns (default `docs/**/*.{md,mdx}`) and `cookbook.exclude`. The home page is
`index`, then the package's `cookbook.index`, then `README.md`, and it maps to
`routeBase`. Other pages drop a leading `docs/`, so `docs/guide.md` becomes
`/guide`.

`registry` sets another registry (default: the npm public registry). It must
serve the package without authentication.

Run `cookbook update` to create or reconcile the lock after editing sources.
Every build and development server uses the exact requested specifier, version,
and integrity stored in `cookbook.lock.json`. The project creator writes this
lock automatically when you start with `--package`.
Artifacts are integrity-checked, extracted with file-count and size limits,
and cached by integrity.

Package Markdown is untrusted by default. Raw HTML is sanitized to safe
elements, HTML-capable frontmatter is stripped, custom `head` entries are discarded,
and MDX cannot execute. Set `trust: "mdx"`
only after reviewing the exact locked artifact; doing so allows its build-time
code to run. Trusted MDX is compiled by Astro, including relative component
imports from the source file's directory. Package-provided indexes, include
patterns, exclude patterns, and every discovered file are confined to the
extracted artifact root.

## Links and assets

Write ordinary file-relative Markdown links. A root-relative link such as
`/guide` is checked against collected routes:

```md
[Install](./getting-started.md)
![Architecture](./assets/architecture.svg)
```

Known document links are rewritten to public routes. Query strings and heading
fragments are preserved, and fragments are checked against the target page's
heading IDs: GitHub-style IDs and [explicit ones](./authoring.mdx#heading-links).
A link to a heading's old ID or to a [moved section](./configuration.md#redirects)
is rewritten to its current place. Inline and reference-style links and images are
supported. Local images and downloadable files are validated, content-hashed,
and copied into the static build.

Absolute web links, `mailto:`, `tel:`, and hash-only links remain unchanged by
default. Set `content.localizeRepositoryLinks: true` to rewrite absolute links
back into the collected documentation when they match `site.repository` or the
current package's `repository` manifest field. GitHub/GitLab `blob`, `tree`, and
`raw` URLs plus Bitbucket `src` URLs are recognized; query strings and fragments
are preserved. Only pages from the same source root as the linking page are
matched; links without a matching collected page remain external.

Missing relative links are errors by default; set
[`build.strict: false`](./configuration.md#build) to make them warnings. Missing
assets, paths escaping an allowed source root, and unsafe URL protocols such as
`javascript:` are always errors.

Run the [doctor command](./cli.md#validate-with-doctor) before committing a
large content move.
