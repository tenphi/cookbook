import { readFile, readdir, stat } from "node:fs/promises";
import { extname, join, posix } from "node:path";
import { gzipSync } from "node:zlib";
import { styleOwnerSelector } from "./style-owner-selector.mjs";

const output = join(process.cwd(), "apps/reference/dist");
const assets = join(output, "_astro");
const entries = await readdir(assets);
const outputEntries = await readdir(output, { recursive: true });
const cssEntries = outputEntries.filter((name) => extname(name) === ".css");
const unexpectedCss = cssEntries.filter(
  (name) => !/^_astro\/tasty\.(?:shared|page)\.[\w-]+\.css$/.test(name),
);
if (unexpectedCss.length > 0) {
  throw new Error(
    `Only extracted Tasty stylesheets may ship. Found: ${unexpectedCss.join(", ")}.`,
  );
}
if (cssEntries.length === 0) {
  throw new Error("The reference build did not emit extracted Tasty CSS.");
}
let largestCss = 0;
let javascript = 0;
let sharedCssPath;
for (const name of entries) {
  const bytes = (await stat(join(assets, name))).size;
  if (extname(name) === ".css") largestCss = Math.max(largestCss, bytes);
  if ([".js", ".mjs"].includes(extname(name))) javascript += bytes;
  if (name.startsWith("tasty.shared.") && extname(name) === ".css") {
    sharedCssPath = join(assets, name);
  }
}
// Semantic typography and the owned page affordances are emitted through
// complete Tasty style trees so every configured field and sub-element reaches
// its target through its owning component or generated-content bridge. Tasty
// 3.8 also emits typed custom-property registrations for configured tokens.
// The four customizable callout palettes add 12 semantic roles in four modes.
// The combined appearance panel, social buttons, and heading permalink targets
// retain complete customizable anatomy. The responsive permalink placement and
// configurable header-logo link add another 1 KiB for these owned surfaces.
// The owned sidebar adds customizable section headings, disclosure carets,
// linked group states, and badges (4 KiB).
// Native drawer and appearance-popover motion, including reduced-motion rules,
// add another 1 KiB of Tasty-generated CSS.
// Customizable heading-link copy feedback adds another 1 KiB.
// The heading color's four modes and configurable Heading style tree add 1 KiB.
// The full customization registry, semantic syntax modifiers, owned search,
// page actions, and mobile contents add ~23 KiB to the previous 163 KiB limit.
// The configurable language popover and mobile placement add about 8 KiB.
// Current measured maximum: 198,287 bytes; keep a small explicit growth margin.
const cssBudget = 200 * 1024;
if (largestCss > cssBudget)
  throw new Error(`Shared CSS is ${largestCss} bytes (budget: ${cssBudget}).`);
if (!sharedCssPath) throw new Error("The shared Tasty stylesheet is missing.");
const sharedCss = await readFile(sharedCssPath, "utf8");
const allCss = (
  await Promise.all(
    cssEntries.map((name) => readFile(join(output, name), "utf8")),
  )
).join("\n");
if (/details:has\(a\[aria-current="page"\]\)/.test(sharedCss)) {
  throw new Error("Sidebar ancestors must not receive current-page styling.");
}
if (/#cookbook__sidebar details > ul > li\s*\{/.test(sharedCss)) {
  throw new Error(
    "Sidebar group indentation must not affect the mobile section selector.",
  );
}
for (const [pattern, label] of [
  [/--sl-/i, "Starlight custom properties"],
  [/@layer\s+starlight/i, "Starlight cascade layers"],
  [/\bsl-[a-z]/i, "legacy renderer classes"],
  [/expressive-code|--ec-/i, "Expressive Code styles"],
]) {
  if (pattern.test(allCss)) {
    throw new Error(`Extracted Tasty CSS still contains ${label}.`);
  }
}
if (/\)\s+:root\s*\{[^}]*--surface-color/.test(sharedCss)) {
  throw new Error(
    "Theme tokens were extracted beneath :root and cannot match the document root.",
  );
}
if (!/:root:where\([^{}]+\)\s*\{[^}]*--surface-color/.test(sharedCss)) {
  throw new Error(
    "Theme-state color tokens are missing from shared Tasty CSS.",
  );
}
if (
  !sharedCss.includes('[data-contrast="more"]') ||
  !/@media\s*\(prefers-contrast:\s*more\)/.test(sharedCss)
) {
  throw new Error(
    "Glaze high-contrast tokens must support both explicit and system modes.",
  );
}
if (sharedCss.includes("color-mix(")) {
  throw new Error(
    "The shared stylesheet contains authored color mixes instead of Glaze output.",
  );
}
if (!/mask:\s*url\("data:image\/svg\+xml/.test(sharedCss)) {
  throw new Error("Extracted Tasty CSS is missing inline SVG icon masks.");
}
if (!sharedCss.includes("view%42ox")) {
  throw new Error(
    "Inline SVG masks lost their case-sensitive viewBox attribute.",
  );
}
if (
  !/\.td-code-block\.td-code-block:where\(\[data-diff\]\) pre\s*>\s*code\s*>\s*\[data-element=Line\]\s*\{[^}]*padding-inline:\s*1rem;[^}]*line-height:/.test(
    sharedCss,
  )
) {
  throw new Error("Diff lines lost their padding or typography rules.");
}
if (
  !/\[data-element="Credit"\]\s*\{[^}]*color:\s*var\(--text-color\)/.test(
    sharedCss,
  ) ||
  !/\[data-element="CreditLink"\][^{]*\{[^}]*color:\s*var\(--accent-text-color\)/.test(
    sharedCss,
  )
) {
  throw new Error(
    "The footer credit must use body text with a brand-colored link.",
  );
}
const home = await readFile(join(output, "index.html"), "utf8");
const componentPage = await readFile(
  join(output, "getting-started/index.html"),
  "utf8",
);
for (const [name, descendant, label] of [
  ["Sidebar", "a > span:where(:first-child)", "left navigation links"],
  [
    "Sidebar",
    '[data-element="GroupLabel"] > span:where(:first-child)',
    "left navigation groups",
  ],
  ["TableOfContents", "a > span", "desktop table of contents"],
  ["MobileMenuToggle", '[data-element="Page"]', "mobile navigation breadcrumb"],
]) {
  const escapedSelector = `${styleOwnerSelector(componentPage, name)} ${descendant.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`;
  // Tasty does not keep declarations in authored order, so check each one.
  const body =
    new RegExp(`${escapedSelector}\\s*\\{([^}]*)\\}`).exec(allCss)?.[1] ?? "";
  if (
    !/(?:^|;)\s*overflow:\s*hidden\s*(?:;|$)/.test(body) ||
    !/text-overflow:\s*ellipsis/.test(body) ||
    !/white-space:\s*nowrap/.test(body)
  ) {
    throw new Error(`Long ${label} must truncate with an ellipsis.`);
  }
}
if (
  !new RegExp(
    `${styleOwnerSelector(componentPage, "HeaderFrame")}\\s*\\{[^}]*--backdrop-blur:\\s*16px;[^}]*backdrop-filter:\\s*blur\\(var\\(--backdrop-blur\\)\\)`,
  ).test(sharedCss) ||
  !sharedCss.includes("var(--header-color)")
) {
  throw new Error(
    "The header must use its semantic translucent surface and backdrop blur.",
  );
}
if (
  !new RegExp(
    `${styleOwnerSelector(componentPage, "TableOfContents")}\\s*\\{[^}]*display:\\s*block`,
  ).test(allCss)
) {
  throw new Error("The desktop table of contents must be visible.");
}
for (const transition of [
  "translate var(--sidebar-transition) ease-out",
  "display var(--sidebar-transition) allow-discrete",
  "overlay var(--sidebar-transition) allow-discrete",
]) {
  if (!allCss.includes(transition)) {
    throw new Error(
      `The mobile drawer is missing its ${transition} transition.`,
    );
  }
}
if (
  // Native panels use data-open; UniAria also holds the entering frame.
  !/\[data-element="Panel"\]:where\(\[data-open\]:popover-open\)\s*\{\s*opacity:\s*1;\s*scale:\s*1;/.test(
    sharedCss,
  ) ||
  !/\[data-element="Panel"\]:where\(\[data-open\]:not\(\[data-entering\]\):popover-open\)\s*\{\s*opacity:\s*1;\s*scale:\s*1;/.test(
    sharedCss,
  ) ||
  !sharedCss.includes("scale: 1 0.96") ||
  !sharedCss.includes("display var(--popover-transition) allow-discrete")
) {
  throw new Error(
    "Native and UniAria popovers must preserve their fade and scale transitions.",
  );
}
const notFound = await readFile(join(output, "404.html"), "utf8");
if (
  !/<title>\s*Page not found \| [^<]+<\/title>/.test(notFound) ||
  !/<meta name="robots" content="noindex, follow"\s*\/>/.test(notFound)
) {
  throw new Error("The 404 page needs a title and noindex metadata.");
}
const sidebarHtml = (html) => {
  const sidebar =
    /<cookbook-sidebar(?=[\s>])[^>]*>([\s\S]*?)<\/cookbook-sidebar>/.exec(
      html,
    )?.[1];
  if (!sidebar) throw new Error("The owned sidebar tree is missing.");
  return sidebar;
};
const guide = await readFile(
  join(output, "getting-started/index.html"),
  "utf8",
);
if (/<cookbook-mobile-toc(?:\s|>)/.test(guide)) {
  throw new Error(
    "Mobile and tablet pages must not render a compact table of contents.",
  );
}
for (const marker of [
  "<cookbook-sidebar-pane",
  'aria-label="Choose section"',
  'aria-label="More"',
  'aria-label="More links"',
  'aria-label="Close navigation"',
]) {
  if (!guide.includes(marker))
    throw new Error(`Responsive navigation is missing ${marker}.`);
}
if ((guide.match(/data-variant="primary"/g) ?? []).length !== 1) {
  throw new Error(
    "Primary header button variants must only apply in the desktop header.",
  );
}
const assertSidebar = (sidebar, tab, sections, routes) => {
  for (const section of sections) {
    if (
      !sidebar.includes(
        `<h2 data-element="SectionHeading"><span>${section}</span>`,
      ) ||
      /<details\b/.test(sidebar)
    ) {
      throw new Error(`${tab} section ${section} must be visible and flat.`);
    }
  }
  for (const route of routes) {
    if (!sidebar.includes(`href="/${route}/"`))
      throw new Error(`Missing ${tab} page: ${route}`);
  }
};
assertSidebar(
  sidebarHtml(
    await readFile(join(output, "getting-started/index.html"), "utf8"),
  ),
  "Guide",
  [
    "Start",
    "AI agents",
    "Author",
    "Customize",
    "Extend",
    "Publish",
    "Maintain",
  ],
  [
    "getting-started",
    "comparison",
    "examples",
    "ai-agents",
    "agents",
    "agent-harness",
    "content-sources",
    "site-navigation",
    "authoring",
    "recipes",
    "theme-and-components",
    "fonts-and-typography",
    "custom-components",
    "customization-rules",
    "plugins",
    "deployment",
    "migration",
    "quality-checks",
    "troubleshooting",
  ],
);
const referenceSidebar = sidebarHtml(
  await readFile(join(output, "component-styles/index.html"), "utf8"),
);
if (
  !/<a\b[^>]*href="\/component-styles\/"[^>]*aria-current="page"/.test(
    referenceSidebar,
  )
) {
  throw new Error(
    "The component reference must be current in the Reference tab.",
  );
}
assertSidebar(
  referenceSidebar,
  "Reference",
  [],
  ["configuration", "component-styles", "publishing", "cli", "architecture"],
);
for (const [pattern, label] of [
  [
    /<link\b(?=[^>]*rel="icon")(?=[^>]*sizes="32x32")(?=[^>]*href="\/_cookbook\/icons\/favicon-32x32\.png")[^>]*>/,
    "32×32 favicon",
  ],
  [
    /<link\b(?=[^>]*rel="apple-touch-icon")(?=[^>]*sizes="180x180")(?=[^>]*href="\/_cookbook\/icons\/apple-touch-icon\.png")[^>]*>/,
    "Apple touch icon",
  ],
  [
    /<link\b(?=[^>]*rel="manifest")(?=[^>]*href="\/_cookbook\/icons\/site\.webmanifest")[^>]*>/,
    "web app manifest",
  ],
  [
    /<meta\b(?=[^>]*name="theme-color")(?=[^>]*media="\(prefers-color-scheme: dark\)")[^>]*>/,
    "dark-scheme theme color",
  ],
]) {
  if (!pattern.test(home)) {
    throw new Error(`The generated ${label} metadata is missing.`);
  }
}
for (const icon of [
  "favicon-32x32.png",
  "apple-touch-icon.png",
  "icon-192x192.png",
  "icon-512x512.png",
  "icon-192x192-maskable.png",
  "icon-512x512-maskable.png",
  "favicon.svg",
  "site.webmanifest",
]) {
  await stat(join(output, "_cookbook", "icons", icon));
}
if (
  !/<script\b(?=[^>]*\bdefer(?:\s|>))(?=[^>]*\bsrc="https:\/\/umami\.tenphi\.me\/script\.js")(?=[^>]*\bdata-website-id="084ca820-b3e3-440d-bf91-c246cf60da48")[^>]*><\/script>/.test(
    home,
  )
) {
  throw new Error("The Cookbook Umami analytics script is missing.");
}
if (/react-dom|tasty\/client|data-reactroot/i.test(home)) {
  throw new Error(
    "The default page unexpectedly contains a React or Tasty client runtime.",
  );
}
const logoPath =
  /<span\b[^>]*data-element="SiteLogo"[^>]*>\s*<img\b[^>]*src="\/(_cookbook\/logos\/[\da-f]+\.svg)"/.exec(
    home,
  )?.[1];
if (
  !logoPath ||
  !(await readFile(join(output, logoPath))).equals(
    await readFile(join(output, "_cookbook/icons/favicon.svg")),
  )
) {
  throw new Error(
    "The reference header and favicon must use the same Cookbook artwork.",
  );
}

// The convention site still exercises the built-in, palette-driven mark.
const conventionOutput = join(process.cwd(), "apps/convention/dist");
const conventionEntries = await readdir(conventionOutput, { recursive: true });
const conventionHome = await readFile(
  join(conventionOutput, "index.html"),
  "utf8",
);
const conventionShared = conventionEntries.find((name) =>
  /^_astro\/tasty\.shared\.[\w-]+\.css$/.test(name),
);
if (
  !/<span\b(?=[^>]*data-element="Logo")[^>]*>/.test(conventionHome) ||
  !conventionShared ||
  !/\[data-element="Mark"\]\s*\{[^}]*color:\s*var\(--logo-mark-color\)/.test(
    await readFile(join(conventionOutput, conventionShared), "utf8"),
  )
) {
  throw new Error(
    "The project logo mark is not styled with its Glaze foreground token.",
  );
}
if (
  !home.includes("data-appearance-scheme") ||
  !home.includes("data-appearance-contrast") ||
  !/<input\b(?=[^>]*type="radio")(?=[^>]*value="more")(?=[^>]*data-appearance-contrast)[^>]*>/.test(
    home,
  ) ||
  !/<button\b(?=[^>]*popovertarget=)(?=[^>]*aria-label="Appearance")[^>]*>/.test(
    home,
  )
) {
  throw new Error("The documentation shell is missing its contrast control.");
}
for (const name of outputEntries.filter(
  (entry) => extname(entry) === ".html",
)) {
  const html = await readFile(join(output, name), "utf8");
  if (/<[a-z][^>]*\sstyle\s*=/i.test(html)) {
    throw new Error(`${name} contains an inline style attribute.`);
  }
  if (/--sl-/i.test(html)) {
    throw new Error(`${name} contains an inline Starlight style token.`);
  }
  if (/\bsl-[a-z]/i.test(html)) {
    throw new Error(`${name} contains a legacy renderer class.`);
  }
  if (/<style(?:\s|>)/i.test(html)) {
    throw new Error(`${name} contains an authored style block.`);
  }
  const stylesheets = [
    ...html.matchAll(
      /<link\b(?=[^>]*rel="stylesheet")[^>]*href="([^"]+)"[^>]*>/gi,
    ),
  ].map((match) => match[1]);
  const unexpectedLinks = stylesheets.filter(
    (href) => !/^\/_astro\/tasty\.(?:shared|page)\.[\w-]+\.css$/.test(href),
  );
  if (unexpectedLinks.length > 0) {
    throw new Error(
      `${name} links non-Tasty stylesheets: ${unexpectedLinks.join(", ")}.`,
    );
  }
}

let conventionHeadingWrappers = 0;
for (const name of conventionEntries.filter(
  (entry) => extname(entry) === ".html",
)) {
  const html = await readFile(join(conventionOutput, name), "utf8");
  for (const match of html.matchAll(
    /<div\b[^>]*\bdata-element="MarkdownHeading"[^>]*>([\s\S]*?)<\/div>/g,
  )) {
    conventionHeadingWrappers += 1;
    const content = match[1] ?? "";
    if (/\bdata-element="MarkdownHeading"/.test(content)) {
      throw new Error(`${name} contains nested heading permalink wrappers.`);
    }
    if ((content.match(/\bdata-element="Anchor"/g) ?? []).length !== 1) {
      throw new Error(`${name} must render exactly one permalink per heading.`);
    }
  }
}
if (conventionHeadingWrappers === 0) {
  throw new Error("The convention build did not render heading permalinks.");
}
await checkAssetBudgets();
console.log(
  `Reference budgets: ${cssEntries.length} Tasty stylesheets; largest CSS ${largestCss} bytes; JavaScript assets ${javascript} bytes.`,
);

async function checkAssetBudgets() {
  const sizes = new Map(
    await Promise.all(
      outputEntries.map(async (file) => [
        file,
        (await stat(join(output, file))).size,
      ]),
    ),
  );
  const total = (extensions) =>
    [...sizes]
      .filter(([file]) => extensions.includes(extname(file)))
      .reduce((sum, [, bytes]) => sum + bytes, 0);
  // Only the five homepages reference this single illustration. Keep it
  // separate so the existing site-wide icon and social image limit still holds.
  const chef = sizes.get("chef.avif");
  if (!chef || !home.includes('src="/chef.avif"'))
    throw new Error("The Cookbook homepage illustration is missing.");
  const budgets = [
    [
      "all JavaScript including lazy Pagefind assets",
      total([".js", ".mjs"]),
      // Include UniAria's runtime, loaded only by pages that use it: popover
      // and dialog for the mobile section popover, tabs for Tabs, CodeGroup
      // and Example sources, and toolbar for Example controls (~111 KB raw,
      // ~33 KB brotli). The measured total is ~858 KiB; keep initial page JS
      // under its existing 24 KiB cap.
      880 * 1024,
    ],
    ["font files", total([".woff2", ".woff", ".ttf"]), 100 * 1024],
    ["homepage illustration", chef, 60 * 1024],
    [
      "images and icons",
      total([".png", ".jpg", ".jpeg", ".svg", ".avif", ".webp"]) - chef,
      100 * 1024,
    ],
  ];
  const guide = await readFile(
    join(output, "getting-started/index.html"),
    "utf8",
  );
  const scripts = [
    ...guide.matchAll(/<script\b[^>]*src="(\/_astro\/[^"?#]+)"/g),
  ].map((match) => match[1].slice(1));
  const initial = new Set();
  const visit = async (file) => {
    if (initial.has(file)) return;
    initial.add(file);
    const source = await readFile(join(output, file), "utf8");
    // Only static imports load eagerly. Search uses dynamic import().
    for (const match of source.matchAll(
      /(?:\bfrom\s*|\bimport\s*)["'](\.[^"']+)["']/g,
    ))
      await visit(posix.normalize(posix.join(posix.dirname(file), match[1])));
  };
  for (const script of scripts) await visit(script);
  const stylesheets = [
    ...guide.matchAll(
      /<link\b(?=[^>]*rel="stylesheet")[^>]*href="(\/_astro\/[^"?#]+)"/g,
    ),
  ].map((match) => match[1].slice(1));
  if (stylesheets.length === 0)
    throw new Error("The guide is missing its extracted stylesheets.");
  const gzipSize = async (file) =>
    gzipSync(await readFile(join(output, file))).length;
  const [htmlGzip, cssGzip, jsGzip] = await Promise.all([
    gzipSize("getting-started/index.html"),
    Promise.all(stylesheets.map(gzipSize)).then((sizes) =>
      sizes.reduce((sum, bytes) => sum + bytes, 0),
    ),
    Promise.all([...initial].map(gzipSize)).then((sizes) =>
      sizes.reduce((sum, bytes) => sum + bytes, 0),
    ),
  ]);
  console.log(
    `Initial guide gzip estimate (first-party HTML/CSS/JS): ${htmlGzip} + ${cssGzip} + ${jsGzip} = ${htmlGzip + cssGzip + jsGzip} bytes.`,
  );
  budgets.push([
    "initial page JavaScript",
    [...initial].reduce((sum, file) => sum + (sizes.get(file) ?? 0), 0),
    // Astro's built-in hover prefetch adds ~2.6 KB to the measured initial JS.
    24 * 1024,
  ]);
  for (const [label, bytes, budget] of budgets) {
    if (bytes > budget)
      throw Error(`${label}: ${bytes} bytes exceeds ${budget}.`);
    console.log(`${label}: ${bytes} / ${budget} bytes.`);
  }
}
