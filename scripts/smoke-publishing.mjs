import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import {
  mkdtemp,
  mkdir,
  writeFile,
  readFile,
  symlink,
  rm,
} from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { Window } from "happy-dom";
const root = process.cwd();
const fixture = await mkdtemp(join(root, ".cookbook-publishing-"));
try {
  await symlink(
    join(root, "apps/convention/node_modules"),
    join(fixture, "node_modules"),
    "dir",
  );
  await writeFile(join(fixture, "package.json"), '{"type":"module"}');
  await writeFile(
    join(fixture, "astro.config.mjs"),
    'import cookbook from "@tenphi/cookbook";export default {site:"https://docs.example.com",base:"/manual/",integrations:[cookbook()]};',
  );
  const config = {
    site: {
      title: "Acme",
      versions: [
        { label: "Current", routeBase: "/" },
        { label: "v1", routeBase: "/v1", index: false },
      ],
      seo: {
        breadcrumbs: true,
      },
    },
    locales: {
      root: { label: "English", lang: "en" },
      fr: { label: "Français" },
    },
    content: { sources: [{ glob: "docs/**/*.{md,mdx}", base: "docs" }] },
    // Two sections that moved from the home page to two other pages.
    redirects: {
      "/#old-setup": "/guide#install",
      "/#old-details": "/component#old__details",
    },
  };
  const writeConfig = () =>
    writeFile(
      join(fixture, "docs.config.ts"),
      `export default ${JSON.stringify(config)};`,
    );
  await writeConfig();
  await mkdir(join(fixture, "docs/fr/v1"), { recursive: true });
  await mkdir(join(fixture, "docs/v1"), { recursive: true });
  await mkdir(join(fixture, "public"));
  await mkdir(join(fixture, "docs/examples"));
  await writeFile(
    join(fixture, "docs/examples/setup.js"),
    "// #region setup\nconst x=1;\n// #endregion setup\n",
  );
  for (const [name, body] of Object.entries({
    index: "# Acme\n\n[Install](./guide.md#install)",
    guide:
      '# Guide\n\nA useful guide.\n\n## Setup {#setup #install}\n\n```js file="./examples/setup.js"\n```\n\n## Input & output {#io #input--output}\n\nBoth ways.',
    "fr/guide": "# Guide français",
    "v1/index": "# Old home",
    "v1/guide": "# Old guide",
    "fr/v1/guide": "# Ancien guide",
    draft: "---\ndraft: true\n---\n# Draft",
    alias:
      "---\nseo:\n  canonical: https://docs.example.com/manual/guide/\n---\n# Duplicate",
    hidden: "---\nseo:\n  index: false\n  image: false\n---\n# No index",
    component:
      'import { Card } from "@tenphi/cookbook/components";\n\n# MDX reader\n\n## Details {#details #old__details}\n\n<Card title="Details">Readable prose</Card>\n',
    example:
      'import { Example } from "@tenphi/cookbook/components";\n\n# Example reader\n\n<Example title="Hover" html="<button>Save</button>" playground="/manual/guide/#setup">\n\nThe button fills blue on hover.\n\n```html title="Markup"\n<button>Save</button>\n```\n\n```css title="Generated CSS"\nbutton:hover { background: blue; }\n```\n\n</Example>\n',
  }))
    await writeFile(
      join(
        fixture,
        `docs/${name}.${["component", "example"].includes(name) ? "mdx" : "md"}`,
      ),
      body,
    );
  const build = () =>
    promisify(execFile)(
      process.execPath,
      [join(root, "apps/convention/node_modules/astro/bin/astro.mjs"), "build"],
      {
        cwd: fixture,
        env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" },
        maxBuffer: 8 * 1024 * 1024,
      },
    );
  await build();
  const checkBuild = async () => {
    const { stdout } = await promisify(execFile)(
      process.execPath,
      [
        join(root, "packages/facade/dist/cli.js"),
        "check-build",
        "--root",
        fixture,
        "--json",
      ],
      { cwd: fixture, maxBuffer: 8 * 1024 * 1024 },
    );
    assert.equal(JSON.parse(stdout).ok, true, stdout);
  };
  await checkBuild();
  const windows = [];
  const page = async (route) => {
    const w = new Window();
    windows.push(w);
    w.document.write(
      await readFile(
        join(fixture, `dist/${route ? route + "/" : ""}index.html`),
        "utf8",
      ),
    );
    return w.document;
  };
  const home = await page("");
  assert.equal(home.title, "Acme");
  const guide = await page("guide");
  assert.equal(guide.title, "Guide | Acme");
  assert.equal(
    guide.querySelector("link[rel=canonical]").href,
    "https://docs.example.com/manual/guide/",
  );
  assert.equal(
    guide.querySelector('meta[property="og:image"]').content,
    "https://docs.example.com/manual/_cookbook/social-preview.png",
  );
  assert.equal(
    guide.querySelector('meta[name="twitter:image"]').content,
    "https://docs.example.com/manual/_cookbook/social-preview.png",
  );
  const socialPreview = await readFile(
    join(fixture, "dist/_cookbook/social-preview.png"),
  );
  assert.equal(socialPreview.subarray(1, 4).toString(), "PNG");
  assert.equal(socialPreview.readUInt32BE(16), 1200);
  assert.equal(socialPreview.readUInt32BE(20), 630);
  assert.equal(
    guide.querySelector('meta[name="twitter:card"]').content,
    "summary_large_image",
  );
  assert.equal(
    JSON.parse(
      guide.querySelector('script[type="application/ld+json"]').textContent,
    ).itemListElement.at(-1).item,
    "https://docs.example.com/manual/guide/",
  );
  const manifest = JSON.parse(
    await readFile(join(fixture, "dist/_cookbook/publishing.json"), "utf8"),
  );
  assert.ok(!manifest.pages.some((p) => p.route === "/draft"));
  const markdown = guide
    .querySelector('link[type="text/markdown"]')
    .getAttribute("href");
  assert.equal(
    guide.querySelector("[data-copy-page]").getAttribute("data-copy-page"),
    markdown,
  );
  const text = await readFile(
    join(fixture, "dist", markdown.slice("/manual/".length)),
    "utf8",
  );
  assert.match(
    text,
    /canonical: "https:\/\/docs.example.com\/manual\/guide\/"/,
  );
  // The fence filled from a file publishes the code itself, without markers.
  assert.ok(text.includes("```js\nconst x=1;\n```"), text);
  assert.ok(!/file=|#region/.test(text), text);
  // Old heading IDs and moved sections keep their anchors in the static
  // page, while readers' Markdown shows only the heading.
  assert.match(text, /^## Setup$/m);
  assert.ok(!text.includes("{#"));
  assert.ok(guide.querySelector("h2#setup > span#install[data-heading-alias]"));
  assert.equal(
    home
      .querySelector('[data-element="Markdown"] p a[href^="/manual/guide/"]')
      .getAttribute("href"),
    "/manual/guide/#setup",
  );
  assert.equal(
    home
      .querySelector('#old-setup[data-element="MovedSection"] a')
      .getAttribute("href"),
    "/manual/guide/#setup",
  );
  // Smart punctuation leaves a `--` ID alone, and an MDX heading keeps its
  // IDs; a second move goes to another page, by a legacy ID.
  assert.ok(
    guide.querySelector("h2#io > span#input--output[data-heading-alias]"),
  );
  assert.equal(
    guide.querySelector("h2#io").textContent.trim(),
    "Input & output",
  );
  assert.match(text, /^## Input & output$/m);
  assert.equal(
    home
      .querySelector('#old-details[data-element="MovedSection"] a')
      .getAttribute("href"),
    "/manual/component/#details",
  );
  assert.ok(
    (await page("component")).querySelector(
      "h2#details > span#old__details[data-heading-alias]",
    ),
  );
  assert.match(text, /language: "en"/);
  const mdx = manifest.pages.find((p) => p.route === "/component");
  const mdxText = await readFile(
    join(fixture, "dist", mdx.markdown.slice(8)),
    "utf8",
  );
  assert.match(mdxText, /Readable prose/);
  assert.ok(!mdxText.includes("import {") && !mdxText.includes("<Card"));
  // An example publishes its outcome and source views as Markdown, without
  // the live preview, its controls or the component.
  const exampleText = await readFile(
    join(
      fixture,
      "dist",
      manifest.pages
        .find((p) => p.route === "/example")
        .markdown.slice("/manual/".length),
    ),
    "utf8",
  );
  assert.equal(
    exampleText.replace(/^---\n[\s\S]*?\n---\n+/, "").trim(),
    '# Example reader\n\nThe button fills blue on hover.\n\n```html title="Markup"\n<button>Save</button>\n```\n\n```css title="Generated CSS"\nbutton:hover { background: blue; }\n```',
  );
  const example = await page("example");
  assert.equal(
    example.querySelectorAll(
      '[data-element="Example"] cookbook-tabs > [data-element="Panel"]',
    ).length,
    2,
  );
  assert.ok(
    example.querySelector('[data-element="Example"] iframe[sandbox][srcdoc]'),
  );
  for (const route of ["v1/guide", "fr/v1/guide", "hidden", "draft"]) {
    const doc = await page(route);
    assert.equal(
      doc.querySelector("meta[name=robots]").content,
      "noindex, follow",
    );
    assert.ok(!doc.querySelector("link[hreflang]"));
  }
  assert.ok(
    (await page("fr/v1/guide")).querySelector(
      'button[aria-label="Version de la documentation: v1"]',
    ),
  );
  assert.equal(
    (await page("hidden")).querySelector('meta[name="twitter:card"]').content,
    "summary",
  );
  assert.ok(!(await page("draft")).querySelector("[data-copy-page]"));
  const sitemap = await readFile(join(fixture, "dist/sitemap-0.xml"), "utf8");
  const llms = await readFile(join(fixture, "dist/llms.txt"), "utf8");
  for (const route of ["v1/guide", "hidden", "draft", "alias"]) {
    assert.ok(!sitemap.includes(`/manual/${route}/`));
    assert.ok(!llms.includes(`/manual/${route}/`));
  }
  assert.ok(sitemap.includes("/manual/fr/guide/"));
  assert.match(llms, /\[Markdown\]/);
  assert.equal(manifest.pages.find((p) => p.route === "/alias").sitemap, false);
  assert.ok(
    guide.querySelector('a[href="/manual/v1/guide/"]'),
    "non-indexed versions stay in navigation",
  );
  config.site.seo.index = false;
  config.site.seo.titleTemplate = "{title} — {site}";
  config.site.seo.image = {
    src: "/social.svg",
    alt: "Acme docs",
    width: 1200,
    height: 630,
  };
  await writeFile(
    join(fixture, "public/social.svg"),
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"></svg>',
  );
  await writeConfig();
  await build();
  await checkBuild();
  const preview = await page("guide");
  assert.equal(preview.title, "Guide — Acme");
  assert.equal(
    preview.querySelector('meta[property="og:image"]').content,
    "https://docs.example.com/manual/social.svg",
  );
  await assert.rejects(
    readFile(join(fixture, "dist/_cookbook/social-preview.png")),
    { code: "ENOENT" },
  );
  assert.equal(
    preview.querySelector("meta[name=robots]").content,
    "noindex, follow",
  );
  assert.ok(!preview.querySelector("link[rel=sitemap]"));
  assert.ok(!preview.querySelector("link[hreflang]"));
  assert.ok(
    !(await readFile(join(fixture, "dist/llms.txt"), "utf8")).includes(
      "[Guide]",
    ),
  );
  assert.ok(
    JSON.parse(
      await readFile(join(fixture, "dist/_cookbook/publishing.json"), "utf8"),
    ).pages.every((p) => !p.index && !p.sitemap),
  );
  config.site.seo.image = false;
  await writeConfig();
  await build();
  await checkBuild();
  const withoutImage = await page("guide");
  assert.ok(!withoutImage.querySelector('meta[property="og:image"]'));
  assert.equal(
    withoutImage.querySelector('meta[name="twitter:card"]').content,
    "summary",
  );
  await assert.rejects(
    readFile(join(fixture, "dist/_cookbook/social-preview.png")),
    { code: "ENOENT" },
  );
  await Promise.all(windows.map((w) => w.happyDOM.close()));
  console.log(
    "Publishing consumer passed: Astro site/base, titles, images, breadcrumbs, canonicals, locale/version indexing, drafts, preview mode, Markdown/copy links, heading IDs and moved sections, code from files, examples, and clean MDX text.",
  );
} finally {
  if (!process.env.COOKBOOK_KEEP_FIXTURE)
    await rm(fixture, { recursive: true, force: true });
  else console.log(`Fixture retained: ${fixture}`);
}
