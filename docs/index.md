---
title: Cookbook
description: Build a static Astro documentation site from your repository or a published npm package, with a theme that fits your product.
template: splash
seo:
  title: Cookbook — docs that stay with the code and fit your product
hero:
  title: Docs, fresh<br>from your <em>repo.</em>
  tagline: Cookbook turns your Markdown, MDX, and OpenAPI files into a searchable docs site with Astro. Build from your repo or a published npm package.
  actions:
    - text: Get started
      link: /getting-started/
      variant: primary
    - text: Compare tools
      link: /comparison/
      variant: secondary
sidebar:
  label: Overview
  order: 1
---

## What you get

- **[API reference](./content-sources.md#openapi-references)**\
  Generate a page for each OpenAPI operation, with parameters, request bodies, responses, and examples.
- **[Interactive examples](./authoring.mdx)**\
  Put code next to a sandboxed preview in MDX. Add tabs, callouts, and step-by-step guides.
- **[Languages and versions](./site-navigation.md#contents-languages-and-versions)**\
  Group pages into tabs and sidebars. Let readers switch language or version without losing their place.
- **[Coding agents](./ai-agents.md)**\
  Give agents versioned docs and optional [harnesspm](https://harnesspm.tenphi.me) tools to check themes and links.
- **[Build checks](./quality-checks.md)**\
  Catch broken links, missing assets, and duplicate routes before you deploy, with errors that name the source file.
- **[Static publishing](./publishing.md)**\
  Deploy HTML, a sitemap, social previews, downloadable Markdown, and `llms.txt` to any static host.

## Start with your repository

Run this from a project that already has a `README.md` or `docs/` directory:

```sh
npm create @tenphi/cookbook@latest docs-site -- --source . --yes
cd docs-site
npm run dev
```

Cookbook reads those files where they live. To have a coding agent set this up,
[ask your agent](./getting-started.md#ask-your-agent). You can also
[start a new site](./getting-started.md#create-your-first-site),
[document the exact files published to npm](./getting-started.md#document-a-published-npm-package),
or [add Cookbook to an Astro project](./getting-started.md#add-to-an-existing-astro-project).

## This site is the example

The page you're reading comes from this repository's
[docs/index.md](https://github.com/tenphi/cookbook/blob/main/docs/index.md).
A small [Astro app](https://github.com/tenphi/cookbook/tree/main/apps/reference)
builds directly from the root `docs/` directory. The [site configuration](https://github.com/tenphi/cookbook/blob/main/apps/reference/docs.config.ts)
sets the colors and typography with [Glaze](https://glaze.tenphi.me) and [Tasty](https://tasty.style).
The [homepage component](https://github.com/tenphi/cookbook/blob/main/apps/reference/Home.astro)
adds the illustration and feature links.

Use the language selector in the header to read this page and the getting-started
guide in Spanish, Russian, Japanese, or Simplified Chinese. Other guides remain
in English for now.

## Explore the docs

- [Getting started](./getting-started.md) covers repositories, npm packages, and
  existing Astro projects, by hand or with a coding agent.
- [Work with a coding agent](./ai-agents.md) has prompts for common cases and
  the decisions that stay with you.
- [Compare documentation tools](./comparison.md) explains Cookbook's content and
  customization model alongside other options.
- [Working examples](./examples.md) show repository, monorepo, npm package,
  language, and preview-site configurations.
- [Search and navigation](./site-navigation.md) explains how readers find pages.
- [Authoring](./authoring.mdx) covers pages, components, and interactive examples.
- [Theme and components](./theme-and-components.md) starts with brand and tokens,
  then points to fonts, built-in styles, and custom components.
- [Deployment](./deployment.md) covers validation and static hosting.

The [configuration reference](./configuration.md), [publishing controls](./publishing.md),
and [CLI reference](./cli.md) cover the full set of options. A coding agent
starts at [For AI agents](./agents.md): the rules that always apply and the
page for each task.
