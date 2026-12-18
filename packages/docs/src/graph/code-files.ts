import { readFile, realpath, stat } from "node:fs/promises";
import {
  dirname,
  extname,
  isAbsolute,
  relative,
  resolve,
  sep,
} from "node:path";
import type { Code, Root } from "mdast";
import { visit } from "unist-util-visit";
import {
  extractCodeRegion,
  fenceMetaTokens,
  type FenceMetaToken,
} from "../markdown/code-fence.js";
import type {
  DocsDiagnostic,
  DocsEntry,
  NormalizedDocsConfig,
} from "../types.js";

/** Meta keys that only tell the graph what to include; the output drops them. */
const INCLUDE_KEYS = new Set(["file", "region", "full"]);
const textDecoder = new TextDecoder("utf-8", { fatal: true });

/**
 * Fill fences such as ```` ```tsx file="./examples/Field.tsx" region="hover" ````
 * from the file they name, so the page, its copy button and its Markdown
 * export show the same tested code. `full` adds the whole file after the
 * excerpt, for the renderer to put in a disclosure. Returns the files read,
 * for development to watch.
 */
export async function includeCodeFiles(
  ast: Root,
  entry: DocsEntry,
  config: NormalizedDocsConfig,
  diagnostics: DocsDiagnostic[],
): Promise<string[]> {
  const fences: Array<{
    node: Code;
    parent: Root["children"];
    tokens: FenceMetaToken[];
  }> = [];
  visit(ast, "code", (node, _index, parent) => {
    // Without a language, Markdown reads ```` ```file="./a.ts" ```` as one.
    const unnamed = node.lang?.includes("=") ?? false;
    const tokens = fenceMetaTokens(
      unnamed ? [node.lang, node.meta].filter(Boolean).join(" ") : node.meta,
    );
    if (!parent || !tokens.some((token) => token.key === "file")) return;
    if (unnamed) node.lang = null;
    fences.push({
      node,
      parent: (parent as { children: Root["children"] }).children,
      tokens,
    });
  });
  const dependencies = new Set<string>();
  const root = await realpath(entry.sourceRoot).catch(() =>
    resolve(entry.sourceRoot),
  );
  for (const { node, parent, tokens } of fences) {
    const report = (
      code: string,
      message: string,
      extra: Partial<DocsDiagnostic> = {},
    ) =>
      diagnostics.push({
        code,
        severity: "error",
        message,
        file: entry.sourcePath,
        ...(node.position ? { line: node.position.start.line } : {}),
        ...extra,
      });
    const value = (key: string) =>
      tokens.find((token) => token.key === key)?.value;
    const file = value("file");
    const region = value("region");
    const full = tokens.some((token) => token.key === "full");
    node.meta =
      tokens
        .filter((token) => !token.key || !INCLUDE_KEYS.has(token.key))
        .map((token) => token.raw)
        .join(" ") || null;
    if (!file) {
      report(
        "DOCS_CODE_FILE_INVALID",
        'A fence\'s file= needs a path, as in file="./example.ts".',
      );
      continue;
    }
    if (node.value.trim()) {
      report(
        "DOCS_CODE_FILE_CONFLICT",
        `The fence includes ${file} and also has its own code.`,
        {
          hint: "Leave a fence with file= empty, or remove file= to keep the written code.",
        },
      );
      continue;
    }
    if (isAbsolute(file) || /^[a-z][\w+.-]*:/i.test(file)) {
      report(
        "DOCS_CODE_FILE_INVALID",
        `Code file ${file} must be a path relative to the page.`,
      );
      continue;
    }
    const absolute = resolve(dirname(entry.absolutePath), file);
    if (!inside(entry.sourceRoot, absolute)) {
      report(
        "DOCS_SOURCE_OUTSIDE_ROOT",
        `Code file ${file} escapes the page's source root.`,
      );
      continue;
    }
    // Watch the file even while it is missing, so creating it refreshes the page.
    dependencies.add(absolute);
    const target = relative(entry.sourceRoot, absolute).split(sep).join("/");
    let text: string;
    try {
      const real = await realpath(absolute);
      if (!inside(root, real)) {
        report(
          "DOCS_SOURCE_OUTSIDE_ROOT",
          `Code file ${file} links outside the page's source root.`,
        );
        continue;
      }
      const info = await stat(real);
      if (!info.isFile())
        throw Object.assign(new Error("not a file"), { code: "not a file" });
      if (info.size > config.build.maxAssetBytes) {
        report(
          "DOCS_CODE_FILE_INVALID",
          `Code file ${file} exceeds ${config.build.maxAssetBytes} bytes.`,
          {
            hint: "Include a region of a smaller file, or raise build.maxAssetBytes.",
          },
        );
        continue;
      }
      const bytes = await readFile(real);
      // A NUL byte marks binary data; the decoder rejects invalid UTF-8.
      if (bytes.includes(0)) throw new TypeError("binary");
      text = textDecoder.decode(bytes);
    } catch (cause) {
      if (cause instanceof TypeError)
        report(
          "DOCS_CODE_FILE_INVALID",
          `Code file ${file} is not UTF-8 text.`,
        );
      else {
        // Name the problem, not the absolute path an fs error carries.
        const code = (cause as { code?: string }).code;
        report(
          "DOCS_CODE_FILE_NOT_FOUND",
          code === "ENOENT" || code === "ENOTDIR"
            ? `Code file ${file} was not found.`
            : `Code file ${file} could not be read (${code ?? (cause as Error).message}).`,
        );
      }
      continue;
    }
    const excerpt = extractCodeRegion(text, region);
    if ("error" in excerpt) {
      const code = {
        missing: "DOCS_CODE_REGION_NOT_FOUND",
        ambiguous: "DOCS_CODE_REGION_AMBIGUOUS",
        unbalanced: "DOCS_CODE_REGION_UNBALANCED",
      }[excerpt.error.kind];
      const at = excerpt.error.line ? `:${excerpt.error.line}` : "";
      report(code, `Code file ${file}${at}: ${excerpt.error.message}.`, {
        related: [
          {
            file: target,
            ...(excerpt.error.line ? { line: excerpt.error.line } : {}),
            message: "The included file.",
          },
        ],
      });
      continue;
    }
    node.value = excerpt.code;
    node.lang ||= extname(absolute).slice(1) || null;
    if (!full || region === undefined) continue;
    const whole = extractCodeRegion(text);
    if ("error" in whole) continue;
    parent.splice(parent.indexOf(node) + 1, 0, {
      type: "code",
      lang: node.lang,
      meta: `title=${JSON.stringify(target)} full-source`,
      value: whole.code,
      ...(node.position ? { position: node.position } : {}),
    });
  }
  return [...dependencies];
}

function inside(root: string, path: string): boolean {
  const rel = relative(resolve(root), resolve(path));
  return (
    rel === "" ||
    (!rel.startsWith(`..${sep}`) && rel !== ".." && !isAbsolute(rel))
  );
}
