import { URL, pathToFileURL } from "node:url";
import { createServer } from "node:http";
import {
  cp,
  mkdir,
  mkdtemp,
  symlink,
  writeFile,
  readFile,
  rm,
  stat,
} from "node:fs/promises";
import { join, extname, resolve, sep } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const root = process.cwd();
const fixture = await mkdtemp(join(root, ".cookbook-browser-"));
const source = join(root, "scripts/fixtures/browser");
const originalConfig = (
  await import(pathToFileURL(join(source, "docs.config.mjs")).href)
).default;
const outputs = new Map();
try {
  for (const name of [
    "manual",
    "wide-logo",
    "tall-logo",
    "custom-header",
    "sidebar-badges",
    "branded-badges",
    "client-navigation",
    "mobile-sidebar",
  ]) {
    const site = join(fixture, name);
    await cp(source, site, { recursive: true });
    await symlink(
      join(root, "apps/convention/node_modules"),
      join(site, "node_modules"),
      process.platform === "win32" ? "junction" : "dir",
    );
    await writeFile(join(site, "package.json"), '{"type":"module"}');
    await writeFile(
      join(site, "astro.config.mjs"),
      `import cookbook from "@tenphi/cookbook";export default {base:"/${name}/",${name === "wide-logo" ? "prefetch:false," : name === "tall-logo" ? "prefetch:{prefetchAll:false}," : ""}integrations:[cookbook()]};`,
    );
    if (name === "client-navigation" || name === "mobile-sidebar") {
      const config = globalThis.structuredClone(originalConfig);
      config.navigation = {
        tabs: [
          {
            label: "Guide",
            link: "/guide",
            items: [
              {
                label: "Guides",
                items: [
                  { label: "Getting started", items: ["/guide", "/contents"] },
                  { label: "Examples", items: ["/prose", "/heading-links"] },
                ],
              },
            ],
          },
          { label: "Versions", link: "/v1", items: ["/v1", "/v1/guide"] },
        ],
      };
      if (name === "client-navigation") {
        // Renamed and moved sections keep their old links working.
        await writeFile(
          join(site, "docs/deep-links.md"),
          [
            "# Deep links",
            "",
            "Read [the renamed section](#extending-vs-replacing-state-maps).",
            "",
            '<a href="#old-update">An old link this build cannot rewrite</a>',
            "",
            ...Array.from(
              { length: 12 },
              (_, index) =>
                `Filler paragraph ${index + 1} pushes the sections below the fold.\n`,
            ),
            "## Change one state {#change-one-state #extending-vs-replacing-state-maps}",
            "",
            "The renamed section.",
            "",
            ...Array.from(
              { length: 12 },
              (_, index) => `More filler ${index + 1}.\n`,
            ),
          ].join("\n"),
        );
        config.redirects = {
          "/deep-links#old-update": "/guide#update-the-site",
        };
      }
      if (name === "mobile-sidebar") {
        config.site.repository = "https://github.com/tenphi/cookbook";
        for (let index = 1; index <= 24; index++) {
          await writeFile(
            join(site, `docs/topic-${index}.md`),
            `# Topic ${index}\n\nDocumentation for topic ${index}.\n`,
          );
          config.navigation.tabs[0].items.push(`/topic-${index}`);
        }
      }
      await writeFile(
        join(site, "docs.config.mjs"),
        `export default ${JSON.stringify(config)};`,
      );
    } else if (name === "sidebar-badges" || name === "branded-badges") {
      await mkdir(join(site, "badge-docs/reference"), { recursive: true });
      for (const [path, content] of Object.entries({
        "index.md": "# Cookbook\n\nBrowse the guides and API reference.\n",
        "authentication.md":
          "# Authentication\n\nConnect your account to get started.\n",
        "offline-support.md":
          "---\nsidebar:\n  badge: NEW\n---\n# Offline support\n\nKeep your documentation available when you are offline.\n\n## Getting started\n\nSave the pages you need before disconnecting.\n",
        "deploying.md":
          "---\nsidebar:\n  badge: UPDATED\n---\n# Deploying\n\nPublish your documentation.\n",
        "reference/index.md": "# Reference\n\nExplore the API.\n",
        "reference/experimental.md":
          '---\nsidebar:\n  badge: "ALPHA < BETA"\n---\n# Experimental\n\nTry upcoming features.\n',
      }))
        await writeFile(join(site, "badge-docs", path), content);
      const config = {
        site: { title: "Cookbook", url: "https://example.com" },
        content: {
          sources: [{ glob: "badge-docs/**/*.md", base: "badge-docs" }],
        },
        navigation: [
          {
            label: "Guides",
            items: [
              "/authentication",
              "/offline-support",
              { label: "Deploying", link: "/deploying", badge: "" },
            ],
          },
          {
            label: "Reference",
            link: "/reference",
            badge: "BETA",
            autogenerate: { directory: "/reference" },
          },
        ],
        ...(name === "branded-badges"
          ? {
              theme: {
                brand: { from: "#d97706" },
                styles: {
                  Sidebar: {
                    Badge: { radius: "0.5rem", fontSize: "0.75rem" },
                  },
                },
              },
            }
          : {}),
      };
      await writeFile(
        join(site, "docs.config.mjs"),
        `export default ${JSON.stringify(config)};`,
      );
    } else if (name === "custom-header") {
      await writeFile(
        join(site, "Header.astro"),
        "<div data-custom-header>Replacement header</div>",
      );
      await writeFile(
        join(site, "Head.astro"),
        "<title>Replacement head</title>",
      );
      await writeFile(
        join(site, "Hero.astro"),
        `---
import { CodeGroup } from "@tenphi/cookbook/components";
---
<section data-standalone-code-group>
  <CodeGroup items={[{ label: "Example", language: "js", code: "const standalone = true;" }]} />
</section>`,
      );
      const config = globalThis.structuredClone(originalConfig);
      config.components = {
        overrides: {
          Header: "./Header.astro",
          Head: "./Head.astro",
          Hero: "./Hero.astro",
        },
      };
      config.theme.presets = { body: { fontSize: "19px" } };
      config.theme.tokens = { "$content-width": "64rem" };
      config.theme.styles = {
        Pagination: { Link: { radius: "13px", border: "3px dashed #border" } },
        Callout: { "$margin-block-end": "37px" },
        Heading: { textWrap: { "": "balance", ":is(h3)": "pretty" } },
        Sidebar: { Link: { padding: "1x" } },
        Markdown: { Quote: { inlinePadding: "29px start" } },
        MarkdownCodeBlock: {
          Pre: { radius: "17px" },
          CopyButton: { padding: "2px", inlineSize: "42px" },
        },
        LanguageSelect: {
          Panel: { padding: "13px", radius: "19px" },
          border: { "": null, "[data-compact]": "4px solid #border" },
        },
      };
      const guide = join(site, "docs/guide.mdx");
      await writeFile(
        guide,
        `${(await readFile(guide, "utf8")).replace("title: Guide", "title: Guide\nbanner:\n  content: 'Read <a href=\"/custom-header/\">the home page</a>'")}\n> Component-owned quotation.\n`,
      );
      await writeFile(
        join(site, "docs.config.mjs"),
        `export default ${JSON.stringify(config)};`,
      );
    } else if (name !== "manual") {
      const width = name === "wide-logo" ? 96 : 32;
      const height = name === "wide-logo" ? 32 : 96;
      await writeFile(
        join(site, "logo.svg"),
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="#315efb"/></svg>`,
      );
      const config = globalThis.structuredClone(originalConfig);
      config.site.title = "Custom documentation";
      delete config.site.versions;
      config.site.logo = { light: "./logo.svg", dark: "./logo.svg" };
      config.theme.presets = {
        h4: {
          fontFamily: "serif",
          fontSize: "28px",
          fontWeight: 500,
          lineHeight: 1.5,
        },
        h5: {
          fontFamily: "serif",
          fontSize: "22px",
          fontWeight: 450,
          lineHeight: 1.6,
        },
        code: { fontSize: "16px", lineHeight: 1.8 },
      };
      config.theme.styles = { SiteLogo: { blockSize: "40px" } };
      await writeFile(
        join(site, "docs.config.mjs"),
        `export default ${JSON.stringify(config)};`,
      );
    }
    await promisify(execFile)(
      process.execPath,
      [join(root, "apps/convention/node_modules/astro/bin/astro.mjs"), "build"],
      {
        cwd: site,
        maxBuffer: 8 * 1024 * 1024,
        env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" },
      },
    );
    outputs.set(name, join(site, "dist"));
  }
} catch (error) {
  console.error(error.stdout, error.stderr);
  await rm(fixture, { recursive: true, force: true });
  process.exit(1);
}
const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".json": "application/json",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".txt": "text/plain",
  ".md": "text/markdown",
};
let requestId = 0;
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    );
    const name = path.split("/")[1];
    const output = outputs.get(name);
    if (!output || !path.startsWith(`/${name}/`)) {
      res.writeHead(404).end();
      return;
    }
    let file = resolve(output, path.slice(name.length + 2));
    if (file !== output && !file.startsWith(`${output}${sep}`)) {
      res.writeHead(404).end();
      return;
    }
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    res.setHeader(
      "content-type",
      types[extname(file)] ?? "application/octet-stream",
    );
    res.setHeader("content-security-policy", "style-src-attr 'none'");
    // Match cacheable static hosting. A reused ID proves that navigation did
    // not fetch another copy from the server after a hover prefetch.
    res.setHeader("cache-control", "public, max-age=60");
    res.setHeader("x-cookbook-request-id", String(++requestId));
    res.end(await readFile(file));
  } catch {
    res.writeHead(404).end("Not found");
  }
});
server.listen(4350, "127.0.0.1", () =>
  console.log("Browser fixture ready at http://127.0.0.1:4350/manual/"),
);
async function stop() {
  server.closeAllConnections();
  server.close();
  await rm(fixture, { recursive: true, force: true });
  process.exit(0);
}
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
