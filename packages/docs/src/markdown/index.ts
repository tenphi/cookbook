import GithubSlugger from "github-slugger";
import { gfmFromMarkdown, gfmToMarkdown } from "mdast-util-gfm";
import { mdxFromMarkdown, mdxToMarkdown } from "mdast-util-mdx";
import { fromMarkdown } from "mdast-util-from-markdown";
import { gfm } from "micromark-extension-gfm";
import { mdxjs } from "micromark-extension-mdxjs";
import { defaultHandlers, toMarkdown } from "mdast-util-to-markdown";
import type {
  Content,
  Heading,
  Link,
  Paragraph,
  PhrasingContent,
  Root,
} from "mdast";
import { visit } from "unist-util-visit";
import type { DocsHeading } from "../types.js";

export interface ParsedMarkdown {
  ast: Root;
  headings: DocsHeading[];
  firstHeading?: string;
  description?: string;
  /** Heading ID blocks such as `{#a b}` that are not a list of valid IDs. */
  invalidHeadingIds?: Array<{ marker: string; line?: number }>;
}

/** An explicit heading ID: letters, marks, digits, `-` and `_`, as slugs use. */
const HEADING_ID_PATTERN = /^[\p{L}\p{M}\p{N}_-]+$/u;
// `## Title {#id #old-id}` at the end of the heading's text.
const HEADING_ID_BLOCK = /(?:^|[ \t]+)\{[ \t]*(#[^{}\n]*?)[ \t]*\}[ \t]*$/;

/**
 * Split a heading ID block's content (`#id #old-id`) into IDs. The first is the
 * heading's canonical ID; the rest keep legacy links working. Returns undefined
 * when a token is not `#` followed by a valid ID.
 */
function parseHeadingIds(content: string): string[] | undefined {
  const ids = content
    .trim()
    .split(/\s+/)
    .map((token) => (token.startsWith("#") ? token.slice(1) : ""));
  return ids.every((id) => HEADING_ID_PATTERN.test(id)) ? ids : undefined;
}

/**
 * Remove a trailing `{#id #old-id}` block from a parsed heading's text.
 */
function splitHeadingIds(text: string): {
  text: string;
  ids?: string[];
  invalid?: string;
} {
  const match = HEADING_ID_BLOCK.exec(text);
  if (!match) return { text };
  const ids = parseHeadingIds(match[1]!);
  const rest = text.slice(0, match.index);
  return ids ? { text: rest, ids } : { text, invalid: match[0].trim() };
}

/**
 * The block the graph writes back for the renderer, escaped for MDX. It spells
 * `_` and runs of `-` as `%5F` and `%2D`, so smart punctuation (`--` to a dash)
 * and emphasis (`__init__`) cannot change an ID before the renderer reads it.
 */
function headingIdsMarker(ids: string[], mdx: boolean): string {
  const block = ids
    .map(
      (id) =>
        `#${id
          .replace(/_/g, "%5F")
          .replace(/-{2,}/g, (run) => "%2D".repeat(run.length))}`,
    )
    .join(" ");
  return mdx ? `\\{${block}\\}` : `{${block}}`;
}

/**
 * Remove the block the graph wrote back with {@link headingIdsMarker} from
 * rendered heading text, and return its IDs.
 */
export function readHeadingIdsMarker(text: string): {
  text: string;
  ids?: string[];
} {
  const match = HEADING_ID_BLOCK.exec(text);
  const ids =
    match &&
    parseHeadingIds(match[1]!.replace(/%2D/g, "-").replace(/%5F/g, "_"));
  return ids ? { text: text.slice(0, match.index), ids } : { text };
}

// A heading line: ATX, possibly in a blockquote or list item, with optional
// closing hashes after the block, or the text line of a setext heading. MDX
// has no indented code, so its headings may sit at any indentation.
const HEADING_PREFIX = {
  md: String.raw`(?: {0,3}(?:>|[-*+]|\d{1,9}[.)])[ \t]?)*[ ]{0,3}`,
  mdx: String.raw`(?:[ \t]*(?:>|[-*+]|\d{1,9}[.)])[ \t]?)*[ \t]*`,
};
const headingLine = (prefix: string) =>
  new RegExp(
    String.raw`^(${prefix}#{1,6}[ \t].*?[ \t])\{([ \t]*#[^{}\n]*)\}([ \t]+#+)?([ \t]*\r?)$`,
  );
const HEADING_LINE = {
  md: headingLine(HEADING_PREFIX.md),
  mdx: headingLine(HEADING_PREFIX.mdx),
};
const SETEXT_TEXT = /^(.*?[ \t])\{([ \t]*#[^{}\n]*)\}([ \t]*\r?)$/;
const SETEXT_UNDERLINE = /^[ \t]*(?:>[ \t]?)*[ \t]*(?:=+|-+)[ \t]*\r?$/;

/**
 * Escape a heading's trailing ID block before parsing: its punctuation, so
 * `{#init #__init__}` is not emphasis, and its braces, which MDX would read as
 * an expression. An author's own escapes (`{#a\_b}`) read as written.
 */
function escapeHeadingIds(body: string, mdx: boolean): string {
  if (!body.includes("{")) return body;
  const escape = (content: string) =>
    content
      .replace(/\\([!-/:-@[-`{-~])/g, "$1")
      .replace(/[!-"$-/:-@[-`{-~]/g, "\\$&");
  const lines = body.split("\n");
  const heading = mdx ? HEADING_LINE.mdx : HEADING_LINE.md;
  const escapeLine = (line: string, index: number) => {
    const atx = heading.exec(line);
    if (atx) return `${atx[1]}\\{${escape(atx[2]!)}\\}${atx[3] ?? ""}${atx[4]}`;
    const setext = SETEXT_TEXT.exec(line);
    if (setext && SETEXT_UNDERLINE.test(lines[index + 1] ?? ""))
      return `${setext[1]}\\{${escape(setext[2]!)}\\}${setext[3]}`;
    return line;
  };
  if (!mdx) {
    // Markdown parses without the escape, so only the lines its parser reads
    // as headings change: raw HTML and code keep their text. That parse runs
    // only when a line could be one, which few documents have.
    if (!lines.some((line, index) => escapeLine(line, index) !== line))
      return body;
    const targets = new Set<number>();
    visit(
      fromMarkdown(body, {
        extensions: [gfm()],
        mdastExtensions: [gfmFromMarkdown()],
      }),
      "heading",
      (node) => {
        const { start, end } = node.position ?? {};
        // A setext heading's block sits on its last line above the underline.
        if (start && end)
          targets.add(end.line > start.line ? end.line - 2 : start.line - 1);
      },
    );
    return lines
      .map((line, index) =>
        targets.has(index) ? escapeLine(line, index) : line,
      )
      .join("\n");
  }
  // MDX fails to parse unescaped braces, so it is scanned outside fenced code.
  // A backtick fence's info string has no backtick: ```js``` is inline code.
  const fenceOpen = new RegExp(
    `^${HEADING_PREFIX.mdx}(?:(\`{3,})(?![^\\n]*\`)|(~{3,}))`,
  );
  const fenceClose = new RegExp(
    `^${HEADING_PREFIX.mdx}(\`{3,}|~{3,})[ \\t]*\\r?$`,
  );
  let fence: string | undefined;
  return lines
    .map((line, index) => {
      if (fence) {
        const close = fenceClose.exec(line)?.[1];
        if (close && close[0] === fence[0] && close.length >= fence.length)
          fence = undefined;
        return line;
      }
      const open = fenceOpen.exec(line);
      if (open) {
        fence = open[1] ?? open[2];
        return line;
      }
      return escapeLine(line, index);
    })
    .join("\n");
}

export function parseMarkdown(
  body: string,
  options: { mdx?: boolean } = {},
): ParsedMarkdown {
  const ast = fromMarkdown(escapeHeadingIds(body, Boolean(options.mdx)), {
    extensions: [gfm(), ...(options.mdx ? [mdxjs()] : [])],
    mdastExtensions: [
      gfmFromMarkdown(),
      ...(options.mdx ? [mdxFromMarkdown()] : []),
    ],
  });
  const slugger = new GithubSlugger();
  const headings: DocsHeading[] = [];
  const invalidHeadingIds: NonNullable<ParsedMarkdown["invalidHeadingIds"]> =
    [];
  let firstHeading: string | undefined;
  let description: string | undefined;

  visit(ast, (node) => {
    if (node.type === "heading") {
      const ids = takeHeadingIds(node, invalidHeadingIds);
      const text = textContent(node);
      // Like Astro, generate slugs only for headings without an explicit ID,
      // so explicit IDs never shift the duplicate suffixes of the others.
      const slug = ids?.[0] ?? slugger.slug(text);
      firstHeading ??= node.depth === 1 ? text : undefined;
      headings.push({
        depth: node.depth,
        text,
        slug,
        ...(ids ? { explicit: true } : {}),
        ...(ids && ids.length > 1 ? { aliases: ids.slice(1) } : {}),
        ...(node.position?.start.line
          ? { line: node.position.start.line }
          : {}),
      });
    } else if (description === undefined && node.type === "paragraph") {
      const text = textContent(node).replace(/\s+/g, " ").trim();
      if (isSuitableDescription(node, text)) description = text.slice(0, 240);
    }
  });

  return {
    ast,
    headings,
    ...(firstHeading ? { firstHeading } : {}),
    ...(description ? { description } : {}),
    ...(invalidHeadingIds.length ? { invalidHeadingIds } : {}),
  };
}

/** Move a heading's trailing ID block out of its text and onto its data. */
function takeHeadingIds(
  heading: Heading,
  invalid: NonNullable<ParsedMarkdown["invalidHeadingIds"]>,
): string[] | undefined {
  const last = heading.children.at(-1);
  if (last?.type !== "text") return undefined;
  const split = splitHeadingIds(last.value);
  if (split.invalid) {
    invalid.push({
      marker: split.invalid,
      ...(heading.position?.start.line
        ? { line: heading.position.start.line }
        : {}),
    });
    return undefined;
  }
  if (!split.ids) return undefined;
  const text = split.text.replace(/[ \t]+$/, "");
  if (text) last.value = text;
  else heading.children.pop();
  heading.data = { ...heading.data, cookbookHeadingIds: split.ids };
  return split.ids;
}

declare module "mdast" {
  interface HeadingData {
    /** Canonical ID, then legacy IDs, from a `{#id #old-id}` block. */
    cookbookHeadingIds?: string[];
  }
}

function isSuitableDescription(node: Paragraph, text: string): boolean {
  if (text.length < 20) return false;
  return !node.children.every((child) =>
    ["image", "imageReference", "link", "linkReference", "html"].includes(
      child.type,
    ),
  );
}

export function textContent(
  node: Heading | Paragraph | PhrasingContent,
): string {
  if ("value" in node && typeof node.value === "string") return node.value;
  if ("children" in node)
    return node.children.map((child) => textContent(child)).join("");
  if (node.type === "image") return node.alt ?? "";
  return "";
}

/**
 * Serialize a tree. `headingIds` writes explicit heading IDs back as an
 * escaped `{#id #old-id}` block, for the renderer; readers' Markdown omits them.
 */
export function serializeMarkdown(
  ast: Root,
  options: { mdx?: boolean; headingIds?: boolean } = {},
): string {
  return toMarkdown(ast, {
    extensions: [gfmToMarkdown(), ...(options.mdx ? [mdxToMarkdown()] : [])],
    ...(options.headingIds
      ? {
          handlers: {
            heading(node, parent, state, info) {
              const value = defaultHandlers.heading(node, parent, state, info);
              const ids = node.data?.cookbookHeadingIds;
              if (!ids) return value;
              const marker = headingIdsMarker(ids, Boolean(options.mdx));
              // A setext heading's block goes before its underline.
              const underline = /\n[ \t]*(?:=+|-+)[ \t]*$/.exec(value);
              return underline
                ? `${value.slice(0, underline.index)} ${marker}${value.slice(underline.index)}`
                : `${value} ${marker}`;
            },
          },
        }
      : {}),
  });
}

/** Remove the leading title the layout renders; returns the removed heading. */
export function removeRenderedTitle(
  ast: Root,
  title: string,
): Heading | undefined {
  const index = ast.children.findIndex((node) => node.type !== "mdxjsEsm");
  const first = ast.children[index];
  if (
    first?.type === "heading" &&
    first.depth === 1 &&
    textContent(first) === title
  ) {
    ast.children.splice(index, 1);
    return first;
  }
  return undefined;
}

export function stripLeadingBadgeBlock(ast: Root): void {
  while (ast.children[0]?.type === "paragraph") {
    const paragraph = ast.children[0];
    const onlyBadgeLike = paragraph.children.every((node) => {
      if (node.type === "text") return node.value.trim() === "";
      if (node.type === "image" || node.type === "imageReference") return true;
      if (node.type === "link") {
        return node.children.every((child) => child.type === "image");
      }
      return false;
    });
    if (!onlyBadgeLike) break;
    ast.children.shift();
  }
}

export function linksIn(ast: Root): Link[] {
  const links: Link[] = [];
  visit(ast, "link", (node) => links.push(node));
  return links;
}

export function cloneAst(ast: Root): Root {
  return structuredClone(ast);
}

export function childrenOf(ast: Root): Content[] {
  return ast.children;
}

export {
  fenceLineMarks,
  fenceMetaTokens,
  type FenceMetaToken,
} from "./code-fence.js";
