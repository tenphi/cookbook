// Build a one-page Cookbook site from a snippet and show what it renders:
// graph diagnostics, the content HTML and the exported Markdown, and with
// --screenshot every appearance at phone and desktop widths. See AGENTS.md.
import { execFile } from "node:child_process";
import { createServer } from "node:http";
import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  stat,
  symlink,
  writeFile,
} from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { URL, pathToFileURL } from "node:url";
import { parseArgs, promisify } from "node:util";

const usage =
  `Usage: pnpm probe [page.md|page.mdx|-] [options]

Builds a throwaway Cookbook site whose docs/index page is the snippet (a file,
or stdin), then prints the graph diagnostics, the rendered content HTML and the
page's exported Markdown. Run \`pnpm build\` first: the probe uses the built packages.

Options:
  --mdx                 Read stdin as MDX (a file's extension decides otherwise)
  --files <dir>         Copy a folder into docs/ first (examples, extra pages);
                        stdin is then read only when the page is ` -
  `
  --config <json>       Merge into docs.config, e.g. '{"redirects":{"/a":"/b"}}'
  --route <route>       Page to inspect (default /)
  --only <parts>        Comma list of diagnostics, html, markdown (default all)
  --select <css>        Print the outerHTML of matches instead of the content root
  --screenshot          Capture the page with Chromium in every appearance
  --schemes <list>      light,dark,light-hc,dark-hc (default all four)
  --widths <list>       Viewport widths in px (default 390,1280)
  --full-page           Capture the whole page instead of the content root
  --computed <css>      Print computed styles of the first match (repeatable);
                        list properties with --props (default color, background-color)
  --props <list>        Comma list of properties for --computed
  --keep                Keep the generated site folder
  -h, --help`;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    mdx: { type: "boolean" },
    files: { type: "string" },
    config: { type: "string" },
    route: { type: "string", default: "/" },
    only: { type: "string" },
    select: { type: "string" },
    screenshot: { type: "boolean" },
    schemes: { type: "string", default: "light,dark,light-hc,dark-hc" },
    widths: { type: "string", default: "390,1280" },
    "full-page": { type: "boolean" },
    computed: { type: "string", multiple: true },
    props: { type: "string", default: "color,background-color" },
    keep: { type: "boolean" },
    help: { type: "boolean", short: "h" },
  },
});
if (values.help) {
  console.log(usage);
  process.exit(0);
}

const root = process.cwd();
const fail = (message) => {
  console.error(`probe: ${message}`);
  process.exit(1);
};
const parts = new Set(
  (values.only ?? "diagnostics,html,markdown").split(",").filter(Boolean),
);
for (const part of parts)
  if (!["diagnostics", "html", "markdown"].includes(part))
    fail(`--only takes diagnostics, html or markdown, not ${part}.`);
const schemes = values.schemes.split(",").filter(Boolean);
for (const scheme of schemes)
  if (!["light", "dark", "light-hc", "dark-hc"].includes(scheme))
    fail(`--schemes takes light, dark, light-hc and dark-hc, not ${scheme}.`);
const widths = values.widths.split(",").map(Number);
if (widths.some((width) => !Number.isInteger(width) || width < 200))
  fail("--widths takes whole pixel widths of at least 200.");
let extraConfig = {};
if (values.config) {
  try {
    extraConfig = JSON.parse(values.config);
  } catch (error) {
    fail(`--config is not JSON: ${error.message}`);
  }
}
const docsModule = join(root, "packages/docs/dist/index.js");
if (!(await exists(docsModule)))
  fail("packages are not built. Run `pnpm build` first.");

const input = positionals[0];
let snippet;
let mdx = Boolean(values.mdx);
if (input && input !== "-") {
  snippet = await readFile(resolve(input), "utf8");
  mdx = extname(input).toLowerCase() === ".mdx";
} else if (input === "-" || (!values.files && !process.stdin.isTTY)) {
  // With --files, stdin is read only for an explicit `-`: an agent's shell
  // has no terminal, and an empty read would replace the folder's index page.
  snippet = await readStream(process.stdin);
}
if (snippet === undefined && !values.files)
  fail("give a page file, pipe a snippet on stdin, or pass --files.");

const site = await mkdtemp(join(root, ".cookbook-probe-"));
const exitCode = await probe().catch((error) => {
  console.error(error.stdout ?? "", error.stderr ?? "", error.message);
  return 1;
});
if (values.keep) console.log(`\nSite kept: ${site}`);
else await rm(site, { recursive: true, force: true });
process.exit(exitCode);

async function probe() {
  await symlink(
    join(root, "apps/convention/node_modules"),
    join(site, "node_modules"),
    process.platform === "win32" ? "junction" : "dir",
  );
  await writeFile(join(site, "package.json"), '{"type":"module"}');
  await writeFile(
    join(site, "astro.config.mjs"),
    'import cookbook from "@tenphi/cookbook";export default {site:"https://probe.example",integrations:[cookbook()]};',
  );
  const config = {
    ...extraConfig,
    site: { title: "Probe", ...extraConfig.site },
  };
  await writeFile(
    join(site, "docs.config.mjs"),
    `export default ${JSON.stringify(config)};`,
  );
  await mkdir(join(site, "docs"));
  if (values.files)
    await cp(resolve(values.files), join(site, "docs"), { recursive: true });
  if (snippet !== undefined)
    await writeFile(join(site, `docs/index.${mdx ? "mdx" : "md"}`), snippet);

  const { createDocsGraph } = await import(pathToFileURL(docsModule).href);
  const graph = await createDocsGraph({ root: site, config });
  const errors = graph.diagnostics.filter((item) => item.severity === "error");
  if (parts.has("diagnostics") || errors.length) {
    section("DIAGNOSTICS");
    console.log(
      graph.diagnostics
        .map(
          (item) =>
            `${item.severity} ${item.code}${item.file ? ` ${item.file}${item.line ? `:${item.line}` : ""}` : ""}: ${item.message}${item.hint ? `\n  ${item.hint}` : ""}`,
        )
        .join("\n") || "(none)",
    );
  }
  if (errors.length) return 1;

  await promisify(execFile)(
    process.execPath,
    [join(root, "apps/convention/node_modules/astro/bin/astro.mjs"), "build"],
    {
      cwd: site,
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" },
      maxBuffer: 16 * 1024 * 1024,
    },
  );
  const output = join(site, "dist");
  const route = values.route.replace(/^\/+|\/+$/g, "");
  const pagePath = route ? `/${route}/` : "/";
  const html = await readFile(join(output, route, "index.html"), "utf8");
  const { Window } = await import("happy-dom");
  const window = new Window();
  window.document.write(html);
  const document = window.document;
  if (parts.has("html") || values.select) {
    section(values.select ? `HTML ${values.select}` : "HTML");
    const nodes = values.select
      ? [...document.querySelectorAll(values.select)]
      : [document.querySelector("[data-element=Markdown]")].filter(Boolean);
    console.log(
      nodes
        .map((node) => (values.select ? node.outerHTML : node.innerHTML))
        .join("\n\n") || "(no match)",
    );
  }
  if (parts.has("markdown")) {
    section("MARKDOWN");
    const href = document
      .querySelector('link[rel="alternate"][type="text/markdown"]')
      ?.getAttribute("href");
    console.log(
      href
        ? await readFile(join(output, href), "utf8")
        : "(this page has no Markdown copy)",
    );
  }
  await window.happyDOM.close();
  if (values.screenshot || values.computed?.length)
    await inBrowser(output, pagePath);
  return 0;
}

async function inBrowser(output, pagePath) {
  const { chromium } = await import("@playwright/test");
  const server = createServer(async (request, response) => {
    try {
      let file = resolve(
        output,
        `.${decodeURIComponent(new URL(request.url, "http://x").pathname)}`,
      );
      if (file !== output && !file.startsWith(`${output}${sep}`))
        throw new Error("outside");
      if ((await stat(file)).isDirectory()) file = join(file, "index.html");
      response.setHeader("content-type", contentType(file));
      response.end(await readFile(file));
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const url = `http://127.0.0.1:${server.address().port}${pagePath}`;
  const browser = await chromium.launch();
  const shots = join(
    root,
    ".cookbook-probe-shots",
    new Date().toISOString().replace(/[:.]/g, "-"),
  );
  try {
    for (const scheme of values.screenshot ? schemes : ["light"]) {
      for (const width of values.screenshot ? widths : [widths.at(-1)]) {
        const context = await browser.newContext({
          viewport: { width, height: 900 },
          colorScheme: scheme.startsWith("dark") ? "dark" : "light",
          contrast: scheme.endsWith("-hc") ? "more" : "no-preference",
          reducedMotion: "reduce",
        });
        const page = await context.newPage();
        await page.goto(url, { waitUntil: "networkidle" });
        await page.evaluate(() => globalThis.document.fonts.ready);
        if (values.computed?.length) {
          section(`COMPUTED ${scheme} ${width}px`);
          for (const selector of values.computed) {
            const result = await page.evaluate(
              ([selector, props]) => {
                const node = globalThis.document.querySelector(selector);
                if (!node) return undefined;
                const style = globalThis.getComputedStyle(node);
                return Object.fromEntries(
                  props.map((prop) => [prop, style.getPropertyValue(prop)]),
                );
              },
              [selector, values.props.split(",")],
            );
            console.log(selector, result ?? "(no match)");
          }
        }
        if (values.screenshot) {
          // Chromium does not paint a frame below the window, so a capture
          // grows the window to the page's height first.
          const height = await page.evaluate(
            () => globalThis.document.documentElement.scrollHeight,
          );
          if (height > 900) {
            await page.setViewportSize({ width, height });
            await page.waitForTimeout(300);
          }
          await mkdir(shots, { recursive: true });
          const path = join(shots, `${scheme}-${width}.png`);
          const target = values["full-page"]
            ? page
            : page.locator(values.select ?? "[data-element=Markdown]").first();
          await target.screenshot({
            path,
            ...(values["full-page"] ? { fullPage: true } : {}),
            animations: "disabled",
          });
          console.log(`screenshot ${path}`);
        }
        await context.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
}

function section(title) {
  console.log(`\n=== ${title} ===`);
}

function contentType(file) {
  return (
    {
      ".html": "text/html",
      ".css": "text/css",
      ".js": "text/javascript",
      ".mjs": "text/javascript",
      ".json": "application/json",
      ".svg": "image/svg+xml",
      ".png": "image/png",
      ".woff2": "font/woff2",
      ".md": "text/markdown",
      ".wasm": "application/wasm",
    }[extname(file)] ?? "application/octet-stream"
  );
}

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

async function readStream(stream) {
  let text = "";
  for await (const chunk of stream) text += chunk;
  return text;
}
