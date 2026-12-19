/** One token of a code fence's info string after the language. */
export interface FenceMetaToken {
  /** The token as written, kept for unrelated metadata. */
  raw: string;
  /** `title` in `title="App.tsx"`; none for a bare `{2-3}` range. */
  key?: string;
  /** The value without quotes or range braces; none for a bare flag. */
  value?: string;
}

// `key="value"`, `key='value'`, `key={1-3}`, `key=value`, `{1-3}` or a flag.
const META_TOKEN =
  /\s*(?:\{([^{}]*)\}|([A-Za-z_][\w-]*)(?:=(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|\{([^{}]*)\}|([^\s"'{}]+)))?|(\S+))/y;

/** Split a fence's meta string into tokens, keeping each token's spelling. */
export function fenceMetaTokens(
  meta: string | null | undefined,
): FenceMetaToken[] {
  const tokens: FenceMetaToken[] = [];
  if (!meta) return tokens;
  META_TOKEN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while (
    META_TOKEN.lastIndex < meta.length &&
    (match = META_TOKEN.exec(meta))
  ) {
    const raw = match[0].trim();
    if (!raw) break;
    const [, range, key, double, single, braced, bare] = match;
    if (range !== undefined) tokens.push({ raw, value: range });
    else if (key !== undefined) {
      const value = double ?? single ?? braced ?? bare;
      tokens.push({
        raw,
        key,
        ...(value === undefined
          ? {}
          : { value: (double ?? single) ? unescape(value) : value }),
      });
    } else tokens.push({ raw });
  }
  return tokens;
}

function unescape(value: string): string {
  return value.replace(/\\(.)/g, "$1");
}

/**
 * Read `1,4-6` as line numbers up to `lastLine`; undefined when it is not a
 * list of ranges. The bound keeps a range such as `1-99999999` cheap.
 */
export function fenceLineRange(
  value: string,
  lastLine: number,
): number[] | undefined {
  const lines: number[] = [];
  for (const part of value.split(",")) {
    const match = /^\s*(\d+)(?:\s*-\s*(\d+))?\s*$/.exec(part);
    if (!match) return undefined;
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (start < 1 || end < start) return undefined;
    for (let line = start; line <= Math.min(end, lastLine); line++)
      lines.push(line);
  }
  return lines;
}

/**
 * Lines a fence marks, inserts or deletes: `{2}` or `mark={2}`, `ins={3}`,
 * `del={4}`, among the code's `lineCount` lines.
 */
export function fenceLineMarks(
  meta: string | null | undefined,
  lineCount: number,
): {
  mark: Set<number>;
  ins: Set<number>;
  del: Set<number>;
} {
  const marks = {
    mark: new Set<number>(),
    ins: new Set<number>(),
    del: new Set<number>(),
  };
  for (const token of fenceMetaTokens(meta)) {
    const kind = token.key ?? (token.value === undefined ? undefined : "mark");
    if ((kind !== "mark" && kind !== "ins" && kind !== "del") || !token.value)
      continue;
    for (const line of fenceLineRange(token.value, lineCount) ?? [])
      marks[kind].add(line);
  }
  return marks;
}

/** Why a file's regions cannot be read. */
export interface CodeRegionError {
  kind: "missing" | "ambiguous" | "unbalanced";
  message: string;
  /** 1-based line in the included file, for marker errors. */
  line?: number;
}

// A line holding only a VS Code folding marker in any common comment syntax:
// `// #region name`, `# #region`, `#region Public Methods` (Python, C#),
// `/* #region */`, `<!-- #region name -->`, `{/* #endregion */}` and
// `-- #region`. The rest of the line, without a comment's closer, is the
// region's name, spaces included. Markers are lowercase, as VS Code reads
// them, so a Markdown `# Region` heading is text. A name follows a space and
// holds no braces, so CSS rules such as `#region-nav {` or `#region a {` are
// code.
const REGION_MARKER =
  /^\s*(\{\s*\/\*+|\/\*+|\/\/+|<!--|--|#+|;+|%+|')?\s*#(end)?region(?:[ \t]+([^\s{}*>-][^{}]*?))?\s*(?:\*+\/\s*\}?|-->)?\s*$/;

// Web files, where `#region` is code (a private field, an ID selector) or text
// and `'`, `;` or `#` start no comment, so a marker needs one of their own
// comments: `// #region`, `/* #region */`, `{/* #region */}`, `<!-- #region -->`.
const WEB_FILE =
  /\.(?:[cm]?[jt]sx?|p?css|postcss|scss|sass|less|styl|x?html?|xml|svg|vue|svelte|astro|mdx?|dart)$/i;
const WEB_COMMENT = /^(?:\/[/*]|\{|<!--)/;

/**
 * Take a named region, or the whole file, from source text: drop every region
 * marker line, then the common indentation and the blank lines around it.
 * `file`, the included file's name, tells which comments a marker can use.
 */
export function extractCodeRegion(
  source: string,
  region?: string,
  file = "",
): { code: string } | { error: CodeRegionError } {
  const webFile = WEB_FILE.test(file);
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  if (lines.at(-1) === "") lines.pop();
  const markers = new Set<number>();
  const open: Array<{ name?: string; start: number }> = [];
  const regions = new Map<string, { start: number; end: number }>();
  const repeated = new Set<string>();
  // The first marker-like line that is code here, named in errors.
  let codeLine: number | undefined;
  const hint = () =>
    codeLine === undefined
      ? ""
      : `; line ${codeLine + 1} is code: a marker here needs a comment, as in // #region`;
  for (const [index, line] of lines.entries()) {
    const match = REGION_MARKER.exec(line);
    if (!match) continue;
    if (webFile && !WEB_COMMENT.test(match[1] ?? "")) {
      codeLine ??= index;
      continue;
    }
    markers.add(index);
    const name = match[3];
    if (!match[2]) {
      open.push({ ...(name ? { name } : {}), start: index });
      continue;
    }
    const start = open.pop();
    if (!start || (name && start.name !== name))
      return {
        error: {
          kind: "unbalanced",
          line: index + 1,
          message: start
            ? `#endregion ${name} closes #region ${start.name ?? "(unnamed)"} from line ${start.start + 1}`
            : `#endregion${name ? ` ${name}` : ""} has no #region before it${hint()}`,
        },
      };
    if (!start.name) continue;
    if (regions.has(start.name)) repeated.add(start.name);
    else regions.set(start.name, { start: start.start, end: index });
  }
  const unclosed = open.pop();
  if (unclosed)
    return {
      error: {
        kind: "unbalanced",
        line: unclosed.start + 1,
        message: `#region ${unclosed.name ?? "(unnamed)"} is never closed`,
      },
    };
  let first = 0;
  let last = lines.length;
  if (region !== undefined) {
    if (repeated.has(region))
      return {
        error: {
          kind: "ambiguous",
          message: `more than one region is named ${region}`,
        },
      };
    const found = regions.get(region);
    if (!found)
      return {
        error: {
          kind: "missing",
          message: `no region is named ${region}; regions: ${[...regions.keys()].join(", ") || "(none)"}${hint()}`,
        },
      };
    first = found.start + 1;
    last = found.end;
  }
  const kept = lines
    .slice(first, last)
    .filter((_, offset) => !markers.has(first + offset))
    .map((line) => (line.trim() ? line : ""));
  while (kept[0] === "") kept.shift();
  while (kept.at(-1) === "") kept.pop();
  const indents = kept.filter(Boolean).map((line) => /^[ \t]*/.exec(line)![0]);
  let common = indents[0] ?? "";
  for (const indent of indents)
    while (!indent.startsWith(common)) common = common.slice(0, -1);
  return {
    code: kept.map((line) => line.slice(common.length)).join("\n"),
  };
}
