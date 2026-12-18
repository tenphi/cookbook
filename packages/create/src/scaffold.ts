import { spawn } from "node:child_process";
import {
  cp,
  mkdir,
  readFile,
  readdir,
  stat,
  writeFile,
} from "node:fs/promises";
import { basename, dirname, join, relative, resolve } from "node:path";
import creatorPackage from "../package.json" with { type: "json" };
import {
  defaultLock,
  normalizeDocsConfig,
  discoverPackage,
  materializePackage,
  packageNameFromSpecifier,
  resolvePackageLock,
  writeDocsLock,
  type PackageDiscovery,
  type PackageLockSource,
} from "@tenphi/docs";

export type PackageManager = "npm" | "pnpm" | "yarn";
export type DeployPreset =
  "github-pages" | "netlify" | "cloudflare-pages" | "vercel" | "none";

export interface ScaffoldOptions {
  package?: string;
  /** Existing repository to document; omit both source and package for a starter. */
  source?: string;
  destination?: string;
  packageManager?: PackageManager;
  install?: boolean;
  brand?: string;
  site?: string;
  base?: string;
  deploy?: DeployPreset;
  trustPackage?: boolean;
  vendor?: boolean;
  confirmNonEmpty?: (destination: string) => Promise<boolean>;
}

export interface ScaffoldResult {
  destination: string;
  lock?: PackageLockSource;
  discovery?: PackageDiscovery;
  packageManager: PackageManager;
  /** Generated GitHub Pages workflow, which may lie outside the destination. */
  workflow?: string;
}

export async function scaffold(
  options: ScaffoldOptions,
): Promise<ScaffoldResult> {
  if (options.package && options.source)
    throw new Error("Choose either --package or --source.");
  if ((options.vendor || options.trustPackage) && !options.package)
    throw new Error("--vendor and --trust-package require --package.");
  normalizeDocsConfig({
    ...(options.site ? { site: { url: options.site } } : {}),
    ...(options.brand ? { theme: { brand: options.brand } } : {}),
  });
  const packageName = options.package
    ? packageNameFromSpecifier(options.package)
    : undefined;
  const destination = resolve(
    options.destination ??
      (packageName
        ? `${packageName.replace(/^@[^/]+\//, "")}-docs`
        : "docs-site"),
  );
  const packageManager = options.packageManager ?? inferPackageManager();
  let existing: string[] = [];
  try {
    existing = await readdir(destination);
  } catch (error) {
    if (!(
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ENOENT"
    ))
      throw error;
  }
  if (existing.length > 0 && !(await options.confirmNonEmpty?.(destination)))
    throw new Error(`Destination is not empty: ${destination}.`);
  const workflow =
    options.deploy === "github-pages"
      ? await githubWorkflowTarget(destination)
      : undefined;
  if (options.source) await readdir(resolve(options.source));
  const lock = options.package
    ? await resolvePackageLock(options.package)
    : undefined;
  const buildDefaults = normalizeDocsConfig().build;
  const packageRoot = lock
    ? await materializePackage(lock, buildDefaults)
    : undefined;
  const discovery = packageRoot
    ? await discoverPackage(packageRoot)
    : undefined;
  await mkdir(destination, { recursive: true });

  const projectLock =
    lock && options.vendor
      ? { ...lock, vendored: ".cookbook/vendor/package" }
      : lock;
  if (packageRoot && projectLock?.vendored) {
    await mkdir(join(destination, ".cookbook", "vendor"), {
      recursive: true,
    });
    await cp(packageRoot, join(destination, projectLock.vendored), {
      recursive: true,
    });
  }

  await Promise.all([
    writeFile(
      join(destination, "package.json"),
      renderPackageJson(packageManager),
      "utf8",
    ),
    writeFile(
      join(destination, "astro.config.ts"),
      renderAstroConfig(options),
      "utf8",
    ),
    writeFile(join(destination, "tsconfig.json"), tsconfig(), "utf8"),
    writeFile(
      join(destination, ".gitignore"),
      "node_modules/\ndist/\n.astro/\n",
      "utf8",
    ),
    writeFile(
      join(destination, "docs.config.ts"),
      renderDocsConfig(
        options,
        discovery?.manifest.name ??
          (options.source
            ? basename(resolve(options.source))
            : "Documentation"),
        destination,
      ),
      "utf8",
    ),
    ...(projectLock
      ? [writeDocsLock(destination, defaultLock([projectLock]))]
      : []),
    ...(!options.package && !options.source
      ? [
          writeFile(
            join(destination, "README.md"),
            "# Documentation\n\nWelcome to your documentation. Add Markdown pages in `docs/` to get started.\n",
            "utf8",
          ),
        ]
      : []),
  ]);
  if (packageManager === "yarn") {
    // Cookbook needs node_modules; an own lockfile keeps the site separate
    // from an enclosing Yarn project.
    await writeNewFile(
      join(destination, ".yarnrc.yml"),
      "nodeLinker: node-modules\n",
    );
    await writeNewFile(join(destination, "yarn.lock"), "");
  }
  await writeNewFile(
    join(destination, "AGENTS.md"),
    renderAgentInstructions(options, packageManager),
  );
  // Claude Code skips AGENTS.md when a CLAUDE.md exists in its folder or
  // above, as in most repositories documented with --source, so import it.
  await writeNewFile(join(destination, "CLAUDE.md"), "@AGENTS.md\n");
  await writeUpgradeSkill(destination);
  if (workflow) {
    await mkdir(dirname(workflow.path), { recursive: true });
    await writeFile(
      workflow.path,
      renderGithubWorkflow(packageManager, workflow.app),
    );
  }
  if (options.deploy === "netlify") {
    await writeFile(
      join(destination, "netlify.toml"),
      `[build]\ncommand = "${packageManager} run build"\npublish = "dist"\n`,
    );
  }
  if (
    options.deploy &&
    options.deploy !== "none" &&
    options.deploy !== "github-pages"
  ) {
    await writeFile(
      join(destination, "DEPLOYMENT.md"),
      renderDeploymentGuide(options.deploy, packageManager),
    );
  }
  if (options.install !== false)
    await installDependencies(destination, packageManager);
  return {
    destination,
    ...(projectLock ? { lock: projectLock } : {}),
    ...(discovery ? { discovery } : {}),
    packageManager,
    ...(workflow ? { workflow: workflow.path } : {}),
  };
}

function renderDeploymentGuide(
  preset: Exclude<DeployPreset, "github-pages" | "none">,
  manager: PackageManager,
): string {
  const details = {
    netlify: [
      "Netlify",
      "Connect this repository in Netlify. `netlify.toml` sets the build command and publish directory. Pull requests receive preview deployments when the Git integration is enabled.",
      "https://docs.netlify.com/build/configure-builds/overview/",
    ],
    "cloudflare-pages": [
      "Cloudflare Pages",
      `Connect this repository in Cloudflare Pages. Set the build command to \`${manager} run build\` and the output directory to \`dist\`. Set the project root to this directory when it is inside a monorepo. Git integration creates preview deployments for branches.`,
      "https://developers.cloudflare.com/pages/framework-guides/deploy-an-astro-site/",
    ],
    vercel: [
      "Vercel",
      "Import this repository into Vercel. Static Astro projects are detected without an adapter. Set the root directory to this project when it is inside a monorepo. Git integration creates preview deployments for pull requests.",
      "https://vercel.com/docs/frameworks/frontend/astro",
    ],
  }[preset];
  return `# Deploy to ${details[0]}\n\n${details[1]}\n\nSet \`site.url\` in \`docs.config.ts\` to the production HTTPS origin before publishing, then run \`${manager} run validate\` (type checking, preflight, production build, and output checks). The static site is written to \`dist/\`. Preview URLs use the production canonical URL unless you override it for previews.\n\nPlatform guide: ${details[2]}\n`;
}

function renderAgentInstructions(
  options: ScaffoldOptions,
  packageManager: PackageManager,
): string {
  const contentLocation = options.source
    ? "Edit the source repository's README.md and docs/ files. The `root` in `docs.config.ts` points there; this app reads them without copying."
    : options.package
      ? `Documentation comes from the package pinned in \`cookbook.lock.json\`. Use \`${packageManager} run update\` to refresh the lock; add local pages through \`content.sources\` in \`docs.config.ts\`.`
      : "Edit `README.md` for the home page and add Markdown or MDX pages under `docs/` for other pages.";
  return `# Cookbook site instructions for coding agents\n\n${contentLocation}\n\n- Read \`docs.config.ts\` before changing content, navigation, or theme. \`astro.config.ts\` loads Cookbook.\n- Start with \`node_modules/@tenphi/cookbook/docs/agents.md\`: the rules that always apply and the page for each task. Read \`customization-rules.md\` there before changing styles. \`llms.txt\` there indexes the installed docs, with the theme and configuration references.\n- Keep Tasty/Glaze styling on the server. Use extracted static CSS and small client scripts for interactions; do not import Cookbook styling, Tasty, or Glaze into browser scripts or client islands.\n- For a Cookbook version upgrade, use \`.agents/skills/upgrade-cookbook/SKILL.md\`.\n- Configure the public HTTPS origin in \`site.url\` in \`docs.config.ts\` before deployment. For a site hosted under a path, set Astro's \`base\` in \`astro.config.ts\`.\n- Run \`${packageManager} run validate\` after changes (type checking, doctor, production build, and output checks). The build writes static HTML, a sitemap when \`site.url\` is set, and \`llms.txt\` into \`dist/\`. At an origin root it also writes \`robots.txt\` with the sitemap URL.\n- Keep headings descriptive and links meaningful. Check the built HTML and discovery files before publishing.\n- Optional: [harnesspm](https://harnesspm.tenphi.me) adds Cookbook's rule, its docs index, its doctor and check-build tools, Tasty and Glaze tools that read this site's theme, and Tasty lint tools to these instructions. Set it up only when the person asks; \`node_modules/@tenphi/cookbook/docs/agent-harness.md\` has the steps.\n`;
}

async function writeUpgradeSkill(destination: string): Promise<void> {
  const directory = join(destination, ".agents", "skills", "upgrade-cookbook");
  await mkdir(directory, { recursive: true });
  const content = await readFile(
    new URL("./skills/upgrade-cookbook/SKILL.md", import.meta.url),
    "utf8",
  );
  await writeNewFile(join(directory, "SKILL.md"), content);
}

/** Write a file the site owner may have customized only when it is absent. */
async function writeNewFile(path: string, content: string): Promise<void> {
  try {
    await writeFile(path, content, { flag: "wx" });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "EEXIST"
    )
      return;
    throw error;
  }
}

export function renderPackageJson(packageManager: PackageManager): string {
  const packageManagerVersion = {
    npm: "npm@11",
    pnpm: "pnpm@11",
    yarn: "yarn@4",
  }[packageManager];
  return `${JSON.stringify(
    {
      name: "cookbook-site",
      version: "0.0.0",
      private: true,
      type: "module",
      engines: { node: ">=22.19" },
      packageManager: packageManagerVersion,
      scripts: {
        dev: "astro dev",
        build: "astro build",
        preview: "astro preview",
        doctor: "cookbook doctor",
        typecheck: "tsc --noEmit",
        validate:
          "tsc --noEmit && cookbook doctor && astro build && cookbook check-build",
        "check-build": "cookbook check-build",
        update: "cookbook update",
      },
      dependencies: {
        astro: "^7.3.2",
        "@tenphi/cookbook": `^${creatorPackage.version}`,
      },
      devDependencies: {
        typescript: "^7.0.2",
      },
    },
    null,
    2,
  )}\n`;
}

export function renderAstroConfig(options: ScaffoldOptions): string {
  return `import { defineConfig } from 'astro/config';\nimport cookbook from '@tenphi/cookbook';\n\nexport default defineConfig({\n  ${options.base ? `base: ${JSON.stringify(options.base)},\n  ` : ""}integrations: [cookbook()],\n});\n`;
}

export function renderDocsConfig(
  options: ScaffoldOptions,
  title: string,
  destination = resolve(options.destination ?? "docs-site"),
): string {
  const config = {
    ...(options.source
      ? {
          root:
            relative(destination, resolve(options.source)).replaceAll(
              "\\",
              "/",
            ) || ".",
        }
      : {}),
    site: { title, ...(options.site ? { url: options.site } : {}) },
    ...(options.package
      ? {
          content: {
            sources: [
              {
                package: options.package,
                ...(options.trustPackage ? { trust: "mdx" } : {}),
              },
            ],
          },
        }
      : {}),
    ...(options.brand ? { theme: { brand: options.brand } } : {}),
  };
  return `import { defineDocsConfig } from '@tenphi/cookbook/config';\n\nexport default defineDocsConfig(${JSON.stringify(config, null, 2)});\n`;
}

function tsconfig(): string {
  return `${JSON.stringify(
    {
      extends: "astro/tsconfigs/strict",
      include: [".astro/types.d.ts", "**/*"],
      exclude: ["dist"],
    },
    null,
    2,
  )}\n`;
}

/**
 * GitHub runs workflows only from the repository root. A site created inside
 * a Git repository gets its workflow there and builds in its own directory.
 */
async function githubWorkflowTarget(
  destination: string,
): Promise<{ path: string; app?: string }> {
  const repository = await repositoryRoot(destination);
  if (!repository || repository === destination)
    return { path: join(destination, ".github", "workflows", "deploy.yml") };
  const path = join(repository, ".github", "workflows", "deploy-docs.yml");
  if (await exists(path))
    throw new Error(
      `GitHub workflow already exists: ${path}. Remove it or choose another --deploy preset.`,
    );
  return {
    path,
    app: relative(repository, destination).replaceAll("\\", "/"),
  };
}

async function repositoryRoot(directory: string): Promise<string | undefined> {
  if (await exists(join(directory, ".git"))) return directory;
  const parent = dirname(directory);
  return parent === directory ? undefined : repositoryRoot(parent);
}

async function exists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

/** `app` is the site's directory relative to the repository root, if any. */
export function renderGithubWorkflow(
  packageManager: PackageManager,
  app?: string,
): string {
  const inApp = (path: string) => JSON.stringify(`${app}/${path}`);
  const lockfile = {
    npm: "package-lock.json",
    pnpm: "pnpm-lock.yaml",
    yarn: "yarn.lock",
  }[packageManager];
  const setup =
    packageManager === "pnpm"
      ? `      - uses: pnpm/action-setup@v6\n${app ? `        with:\n          package_json_file: ${inApp("package.json")}\n` : ""}`
      : packageManager === "yarn"
        ? "      - run: corepack enable\n"
        : "";
  const install = {
    npm: "npm ci",
    pnpm: "pnpm install --frozen-lockfile",
    yarn: "yarn install --immutable",
  }[packageManager];
  // `working-directory` applies only to `run` steps; actions take full paths.
  const defaults = app
    ? `    defaults:\n      run:\n        working-directory: ${JSON.stringify(app)}\n`
    : "";
  const cachePath = app
    ? `          cache-dependency-path: ${inApp(lockfile)}\n`
    : "";
  const output = app ? inApp("dist") : "dist";

  return `name: Deploy documentation\n\non:\n  push:\n    branches: [main]\n  workflow_dispatch:\n\npermissions:\n  actions: read\n  contents: read\n  pages: write\n  id-token: write\n\nconcurrency:\n  group: github-pages\n  cancel-in-progress: false\n\njobs:\n  build:\n    runs-on: ubuntu-latest\n${defaults}    steps:\n      - uses: actions/checkout@v7\n${setup}      - uses: actions/setup-node@v7\n        with:\n          node-version: 22\n          cache: ${packageManager}\n${cachePath}      - run: ${install}\n      - run: ${packageManager} run validate\n      - uses: actions/configure-pages@v6\n      - uses: actions/upload-pages-artifact@v5\n        with:\n          path: ${output}\n\n  deploy:\n    environment:\n      name: github-pages\n      url: \${{ steps.deployment.outputs.page_url }}\n    runs-on: ubuntu-latest\n    needs: build\n    steps:\n      - name: Deploy to GitHub Pages\n        id: deployment\n        uses: actions/deploy-pages@v5\n`;
}

async function installDependencies(
  destination: string,
  manager: PackageManager,
): Promise<void> {
  await new Promise<void>((resolvePromise, reject) => {
    const child = spawn(manager, ["install"], {
      cwd: destination,
      stdio: "inherit",
      shell: process.platform === "win32",
    });
    child.once("error", reject);
    child.once("exit", (code) =>
      code === 0
        ? resolvePromise()
        : reject(new Error(`${manager} install exited with ${code}.`)),
    );
  });
}

export function inferPackageManager(
  userAgent = process.env.npm_config_user_agent,
): PackageManager {
  if (userAgent?.startsWith("pnpm/")) return "pnpm";
  if (userAgent?.startsWith("yarn/")) return "yarn";
  return "npm";
}
