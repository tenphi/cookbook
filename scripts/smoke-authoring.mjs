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
const fixture = await mkdtemp(join(root, ".cookbook-authoring-"));
try {
  await symlink(
    join(root, "apps/convention/node_modules"),
    join(fixture, "node_modules"),
    "dir",
  );
  await writeFile(join(fixture, "package.json"), '{"type":"module"}');
  await writeFile(
    join(fixture, "astro.config.mjs"),
    `import cookbook from "@tenphi/cookbook";export default {site:"https://docs.example.com",base:"/manual/",markdown:{shikiConfig:{langs:[{name:"acme",scopeName:"source.acme",patterns:[{match:"HELLO",name:"keyword.control.acme"}]}],transformers:[{name:"acme-marker",pre(node){node.properties["data-acme-highlight"]=""}}]}},integrations:[cookbook()]};`,
  );
  const config = {
    site: { title: "Authoring" },
    tableOfContents: { mobile: true },
    content: {
      sources: [
        { glob: "docs/**/*.{md,mdx}", base: "docs" },
        { openapi: "api.json", routeBase: "/api" },
      ],
    },
  };
  const writeConfig = () =>
    writeFile(
      join(fixture, "docs.config.ts"),
      `export default ${JSON.stringify(config)};`,
    );
  await writeConfig();
  await mkdir(join(fixture, "docs"));
  await writeFile(
    join(fixture, "docs/hero.svg"),
    '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="240"><rect width="720" height="240" fill="blue"/></svg>',
  );
  await writeFile(
    join(fixture, "docs/index.mdx"),
    '---\ntitle: Authoring\nhero:\n  image:\n    file: ./hero.svg\n    alt: Wide preview\n---\nimport {CodeGroup} from "@tenphi/cookbook/components";\n\n## Installation\n\n<CodeGroup items={[{label:"Custom",language:"acme",code:"HELLO world"},{label:"JavaScript",language:"js",code:"const answer = 42"}]} />\n\n## Usage\n\n```acme\nHELLO fence\n```\n',
  );
  // Fences filled from a tested file: an MDX page keeps JSX, braces and
  // backticks as code, and its Markdown copy stands alone.
  await mkdir(join(fixture, "docs/examples"));
  await writeFile(
    join(fixture, "docs/examples/Field.tsx"),
    [
      'import { tasty } from "@tenphi/tasty";',
      "",
      "export const Field = tasty({",
      "  styles: {",
      "    // #region hover",
      "    fill: { hovered: '#blue.12' },",
      "",
      "    label: `a ${'```'} fence`,",
      "    // #endregion hover",
      "  },",
      "});",
      "",
      "export const render = () => <Field label={`x`} />;",
      "",
    ].join("\n"),
  );
  await writeFile(
    join(fixture, "docs/fences.mdx"),
    [
      "# Included code",
      "",
      '```tsx file="./examples/Field.tsx" region="hover" full {1} ins={3}',
      "```",
    ].join("\n"),
  );
  // An example: a scripted preview, labeled sources (one from a file) and an
  // outcome that the Markdown copy keeps without the frame or its scripts.
  await writeFile(
    join(fixture, "docs/example.mdx"),
    [
      "---",
      "title: Example",
      "---",
      'import { Example } from "@tenphi/cookbook/components";',
      "",
      "Before.",
      "",
      `<Example title="Hover fill" html={'<button>Hover</button>'} javascript={"document.body.dataset.ready = ''"} playground="/manual/play/?x=1#y" resize reset appearance>`,
      "",
      "The button fills blue on hover.",
      "",
      '```tsx file="./examples/Field.tsx" region="hover" title="One-state edit"',
      "```",
      "",
      '```css title="Generated CSS"',
      "button:hover { background: blue; }",
      "```",
      "",
      "</Example>",
      "",
      "After.",
    ].join("\n"),
  );
  await writeFile(
    join(fixture, "docs/quiet.md"),
    "---\ntitle: Quiet\ntableOfContents:\n  mobile: false\n---\n## First\n\nWords.\n\n## Second\n",
  );
  await writeFile(
    join(fixture, "api.json"),
    JSON.stringify({
      openapi: "3.1.0",
      info: { title: "Acme API", version: "1" },
      security: [{ Token: [] }],
      components: {
        securitySchemes: { Token: { type: "http", scheme: "bearer" } },
        examples: { Result: { value: { id: 0 } } },
      },
      paths: {
        "/items/{id}": {
          parameters: [
            { name: "id", in: "path", required: true, description: "Default" },
          ],
          get: {
            operationId: "getItem",
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                description: "Override",
                example: 0,
              },
            ],
            responses: {
              200: {
                description: "OK",
                content: {
                  "application/json": {
                    examples: {
                      result: { $ref: "#/components/examples/Result" },
                    },
                  },
                },
              },
            },
          },
        },
      },
    }),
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
  const w = new Window();
  w.document.write(await readFile(join(fixture, "dist/index.html"), "utf8"));
  const doc = w.document;
  const hero = doc.querySelector('img[alt="Wide preview"]');
  assert.equal(hero.getAttribute("width"), "720");
  assert.equal(hero.getAttribute("height"), "240");
  assert.equal(hero.getAttribute("fetchpriority"), "high");
  assert.ok(hero.getAttribute("src").startsWith("/manual/"));
  assert.equal(doc.querySelectorAll("pre[data-acme-highlight]").length, 3);
  assert.equal(doc.querySelectorAll("[data-syntax-keyword]").length, 3);
  // The fence copies itself; the code group copies its open tab from the tab row.
  assert.equal(
    doc.querySelectorAll("cookbook-code-block [data-copy-code]").length,
    1,
  );
  assert.equal(
    doc.querySelectorAll(
      'cookbook-tabs[data-element="CodeGroup"] > [data-element="CopyButton"]',
    ).length,
    1,
  );
  assert.ok(doc.querySelector('cookbook-mobile-toc a[href="#usage"]'));
  assert.ok(!doc.querySelector("[style]"));
  assert.ok(
    !(await readFile(join(fixture, "dist/quiet/index.html"), "utf8")).includes(
      'data-element="MobileTableOfContents"',
    ),
  );
  const apiWindow = new Window();
  apiWindow.document.write(
    await readFile(join(fixture, "dist/api/get-item/index.html"), "utf8"),
  );
  const api = apiWindow.document;
  const article = api.querySelector("[data-element=Markdown]").textContent;
  for (const text of ["HTTP bearer", "Override", "Example: result"])
    assert.ok(article.includes(text));
  assert.equal(api.querySelectorAll("tbody tr").length, 1);
  assert.ok(api.querySelector('a[href="/manual/api/"]'));
  assert.ok(!api.querySelector("[style]"));
  await apiWindow.happyDOM.close();
  const fencesWindow = new Window();
  fencesWindow.document.write(
    await readFile(join(fixture, "dist/fences/index.html"), "utf8"),
  );
  const fences = fencesWindow.document;
  const excerpt =
    "fill: { hovered: '#blue.12' },\n\nlabel: `a ${'```'} fence`,";
  const [excerptBlock, fullBlock] = fences.querySelectorAll(
    "[data-element=Markdown] cookbook-code-block",
  );
  assert.equal(excerptBlock.querySelector("pre").textContent, excerpt);
  assert.ok(excerptBlock.hasAttribute("data-line-marks"));
  const lines = excerptBlock.querySelectorAll('[data-element="Line"]');
  assert.ok(lines[0].hasAttribute("data-marked"));
  assert.ok(lines[2].hasAttribute("data-inserted"));
  assert.ok(excerptBlock.querySelector("[data-copy-code]"));
  const disclosure = fullBlock.parentElement;
  assert.equal(disclosure.tagName, "DETAILS");
  assert.equal(
    disclosure.querySelector("summary").textContent,
    "docs/examples/Field.tsx",
  );
  assert.ok(
    fullBlock
      .querySelector("pre")
      .textContent.includes(
        "export const render = () => <Field label={`x`} />;",
      ),
  );
  assert.ok(!fullBlock.querySelector("pre").textContent.includes("#region"));
  const copiedPage = fences
    .querySelector("[data-copy-page]")
    .getAttribute("data-copy-page");
  const exported = await readFile(
    join(fixture, "dist", copiedPage.replace(/^\/manual\//, "")),
    "utf8",
  );
  assert.ok(
    exported.includes(
      `\`\`\`\`tsx {1} ins={3}\n${excerpt}\n\`\`\`\`\n\n\`\`\`\`tsx title="docs/examples/Field.tsx"\n`,
    ),
    exported,
  );
  assert.ok(!/file=|full-source|#region/.test(exported), exported);
  await fencesWindow.happyDOM.close();
  const exampleWindow = new Window();
  exampleWindow.document.write(
    await readFile(join(fixture, "dist/example/index.html"), "utf8"),
  );
  const example = exampleWindow.document.querySelector(
    '[data-element="Example"]',
  );
  assert.equal(example.getAttribute("aria-label"), "Hover fill");
  const exampleFrame = example.querySelector("iframe");
  assert.equal(
    exampleFrame.getAttribute("sandbox"),
    "allow-forms allow-scripts",
  );
  assert.ok(exampleFrame.getAttribute("srcdoc").includes('data-theme="light"'));
  assert.ok(exampleFrame.hasAttribute("data-appearance"));
  // The width and reset controls wait for the page script.
  assert.ok(example.querySelector("[data-example-widths]").hidden);
  assert.ok(example.querySelector("[data-example-reset]").hidden);
  assert.equal(
    example.querySelector('a[data-element="Control"]').getAttribute("href"),
    "/manual/play/?x=1#y",
  );
  assert.equal(
    example.querySelector('[data-element="Outcome"]').textContent.trim(),
    "The button fills blue on hover.",
  );
  const sourceTabs = example.querySelector(
    'cookbook-tabs[data-element="CodeTabs"]',
  );
  // Each tab is keyed like its panel, which names itself until the tabs run.
  assert.deepEqual(
    [
      ...sourceTabs.querySelectorAll(
        ':scope > [data-element="List"] > [data-key]',
      ),
    ].map((tab) => [tab.getAttribute("data-key"), tab.textContent.trim()]),
    [
      ["0", "One-state edit"],
      ["1", "Generated CSS"],
    ],
  );
  assert.deepEqual(
    [...sourceTabs.querySelectorAll(':scope > [data-element="Panel"]')].map(
      (panel) => [
        panel.getAttribute("data-key"),
        panel.querySelector('[data-element="Caption"]').textContent,
      ],
    ),
    [
      ["0", "One-state edit"],
      ["1", "Generated CSS"],
    ],
  );
  assert.equal(
    sourceTabs.querySelector('[data-element="Panel"] pre').textContent,
    excerpt,
  );
  // One copy control for the open tab; the blocks keep none of their own.
  assert.equal(
    sourceTabs.querySelectorAll(':scope > [data-element="CopyButton"]').length,
    1,
  );
  assert.equal(sourceTabs.querySelectorAll("[data-copy-code]").length, 0);
  assert.ok(!exampleWindow.document.querySelector("[style]"));
  const exampleMarkdown = await readFile(
    join(
      fixture,
      "dist",
      exampleWindow.document
        .querySelector("[data-copy-page]")
        .getAttribute("data-copy-page")
        .replace(/^\/manual\//, ""),
    ),
    "utf8",
  );
  assert.equal(
    exampleMarkdown.slice(exampleMarkdown.indexOf("\n---\n") + 5).trim(),
    [
      "# Example",
      "",
      "Before.",
      "",
      "The button fills blue on hover.",
      "",
      '````tsx title="One-state edit"',
      excerpt,
      "````",
      "",
      '```css title="Generated CSS"',
      "button:hover { background: blue; }",
      "```",
      "",
      "After.",
    ].join("\n"),
  );
  await exampleWindow.happyDOM.close();
  config.tableOfContents = false;
  await writeConfig();
  await build();
  assert.ok(
    !(await readFile(join(fixture, "dist/index.html"), "utf8")).includes(
      'data-element="MobileTableOfContents"',
    ),
  );
  config.tableOfContents = { mobile: true };
  await writeConfig();
  // Doctor names the page, the line in the file (frontmatter included) and
  // the included file, and reports a heading ID block that lists no IDs.
  await writeFile(
    join(fixture, "docs/broken.md"),
    '---\ntitle: Broken\n---\n# Broken\n\n```ts file="./examples/Field.tsx" region="focus"\n```\n\n## Setup {#set up}\n',
  );
  const doctor = await promisify(execFile)(
    process.execPath,
    [join(root, "packages/facade/dist/cli.js"), "doctor"],
    { cwd: fixture, env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" } },
  ).then(
    () => assert.fail("Doctor must reject a missing region"),
    (error) => `${error.stdout}${error.stderr}`,
  );
  assert.ok(
    doctor.includes(
      "ERROR DOCS_CODE_REGION_NOT_FOUND docs/broken.md:6: Code file ./examples/Field.tsx: no region is named focus; regions: hover.",
    ),
    doctor,
  );
  assert.ok(
    doctor.includes(
      'ERROR DOCS_HEADING_ID_INVALID docs/broken.md:9: Heading ID block {#set up} must list IDs as #id, using letters, digits, "-" and "_".',
    ),
    doctor,
  );
  await rm(join(fixture, "docs/broken.md"));
  if (process.env.COOKBOOK_KEEP_FIXTURE) await build();
  await w.happyDOM.close();
  console.log(
    "Authoring consumer passed: shared custom highlighting, code copy, code fences from files and regions, examples and their Markdown, optional mobile contents, non-square hero dimensions and base paths.",
  );
} finally {
  if (!process.env.COOKBOOK_KEEP_FIXTURE)
    await rm(fixture, { recursive: true, force: true });
  else console.log(`Fixture retained: ${fixture}`);
}
