import { fenceLineMarks, fenceMetaTokens } from "@tenphi/docs/markdown";

const comment = "var(--syntax-comment-color)";
const punctuation = "var(--syntax-punctuation-color)";
const keyword = "var(--syntax-keyword-color)";
const string = "var(--syntax-string-color)";
const token = "var(--syntax-token-color)";
const property = "var(--syntax-property-color)";
const number = "var(--syntax-number-color)";
const func = "var(--syntax-function-color)";
const value = "var(--syntax-value-color)";
const operator = "var(--syntax-operator-color)";
const foreground = "var(--syntax-text-color)";
const background = "var(--syntax-bg-color)";
const inserted = "var(--green-text-color)";
const deleted = "var(--red-text-color)";

type HighlightToken = {
  content: string;
  offset: number;
  color?: string;
};

const shellLanguages = new Set(["bash", "sh", "shell", "shellscript", "zsh"]);
const shellPlaceholder = /<[A-Za-z][A-Za-z0-9_-]*>/g;

/**
 * Shell grammars interpret documentation placeholders such as `<plan-id>` as
 * redirections and can split the final character into an unscoped token. Keep
 * the placeholder name visually coherent while retaining the operator color
 * on the angle brackets.
 */
const bashPlaceholderTransformer = {
  name: "cookbook:bash-placeholders",
  enforce: "post" as const,
  tokens(
    this: { source: string; options: { lang?: string } },
    lines: HighlightToken[][],
  ): HighlightToken[][] | undefined {
    if (!this.options.lang || !shellLanguages.has(this.options.lang)) return;
    const ranges = [...this.source.matchAll(shellPlaceholder)].map((match) => ({
      start: (match.index ?? 0) + 1,
      end: (match.index ?? 0) + match[0].length - 1,
    }));
    if (ranges.length === 0) return;

    for (const line of lines) {
      for (const highlighted of line) {
        const start = highlighted.offset;
        const end = start + highlighted.content.length;
        if (ranges.some((range) => start < range.end && end > range.start)) {
          highlighted.color = string;
        }
      }
    }
    return lines;
  },
};

type HastElement = {
  type?: string;
  tagName?: string;
  value?: string;
  properties: Record<string, unknown>;
  children?: HastElement[];
};

const syntaxColors = new Map(
  [
    comment,
    punctuation,
    keyword,
    string,
    token,
    property,
    number,
    func,
    value,
    operator,
    foreground,
    background,
    inserted,
    deleted,
  ].map((color) => [color, color.slice(6, -7)]),
);

/** Keep grammar classification in Shiki and all presentation in Tasty. */
const tastyModifiersTransformer = {
  name: "cookbook:tasty-modifiers",
  enforce: "post" as const,
  root(root: HastElement): void {
    const visit = (node: HastElement) => {
      const style = node.properties?.style;
      if (typeof style === "string") {
        for (const declaration of style.split(";")) {
          if (!declaration.trim()) continue;
          const separator = declaration.indexOf(":");
          const key = declaration.slice(0, separator).trim();
          const value = declaration.slice(separator + 1).trim();
          let modifier: string | undefined;
          if (key === "color") modifier = syntaxColors.get(value);
          else if (key === "background-color" && value === background)
            modifier = "syntax-bg";
          else if (key === "font-style" && value === "italic")
            modifier = "syntax-italic";
          else if (key === "font-weight" && value === "bold")
            modifier = "syntax-strong";
          else if (key === "text-decoration" && value === "underline")
            modifier = "syntax-underline";
          else if (key === "overflow-x" && value === "auto")
            modifier = "syntax-scroll";
          else if (
            (key === "white-space" && value === "pre-wrap") ||
            (key === "word-wrap" && value === "break-word")
          )
            modifier = "syntax-wrap";
          else if (key === "user-select" && value === "none")
            modifier = "syntax-marker";
          if (!modifier)
            throw new Error(
              `Unsupported Shiki style ${JSON.stringify(declaration)}. Use semantic data modifiers and theme.styles.SyntaxHighlight for custom transformers.`,
            );
          node.properties[`data-${modifier}`] = "";
        }
        delete node.properties.style;
      }
      // Keep the stable syntax root class; normalize line anatomy and reject
      // authored token/modifier classes before serialization.
      const classValues = [node.properties?.class, node.properties?.className];
      const classes = classValues.flatMap((value) =>
        typeof value === "string"
          ? value.split(/\s+/).filter(Boolean)
          : Array.isArray(value)
            ? value
            : [],
      );
      if (
        classValues.some(
          (value) => typeof value === "string" || Array.isArray(value),
        )
      ) {
        for (const name of classes) {
          if (
            name === "astro-code" ||
            name === "tasty-code" ||
            name === "shiki"
          ) {
            node.properties["data-syntax"] = "";
          } else if (name === "line") {
            node.properties.dataElement = "Line";
          } else if (node.tagName !== "pre") {
            throw new Error(
              `Unsupported Shiki class ${JSON.stringify(name)}. Use semantic data modifiers and theme.styles.SyntaxHighlight for custom transformers.`,
            );
          }
        }
        delete node.properties.className;
        if (node.tagName === "pre") {
          node.properties.class = [
            "tasty-code",
            ...classes.filter(
              (name) => !["astro-code", "tasty-code", "shiki"].includes(name),
            ),
          ].join(" ");
        } else {
          delete node.properties.class;
        }
      }
      node.children?.forEach(visit);
      // Some grammars wrap empty lines in an empty token span. Canonicalize
      // those lines so :empty works consistently in fences and CodeGroup.
      if (
        node.properties?.dataElement === "Line" &&
        node.children?.every(emptyToken)
      ) {
        node.children = [];
      }
    };
    visit(root);
  },
};

function emptyToken(node: HastElement): boolean {
  return node.type === "text"
    ? node.value === ""
    : node.tagName === "span" && (node.children ?? []).every(emptyToken);
}

type LineTransformerContext = {
  source: string;
  options: { lang?: string; meta?: { __raw?: string } };
};

const diffLanguages = new Set(["diff", "patch"]);
const lineMarks = new WeakMap<object, ReturnType<typeof fenceLineMarks>>();

function marksOf(context: LineTransformerContext) {
  let marks = lineMarks.get(context.options);
  if (!marks) {
    marks = fenceLineMarks(
      context.options.meta?.__raw,
      context.source.split(/\r?\n/).length,
    );
    lineMarks.set(context.options, marks);
  }
  return marks;
}

/**
 * The diff grammar colors individual tokens, but it does not expose a stable
 * whole-line selector. Add semantic modifiers so insertions and deletions can
 * receive subtle, full-width surfaces without hiding their +/- markers. Fence
 * meta marks lines in any language the same way: `{2-3}` or `mark={2-3}`,
 * `ins={4}` and `del={5}`; there the line keeps a +/- marker of its own.
 */
const diffLineTransformer = {
  name: "cookbook:diff-lines",
  pre(this: LineTransformerContext, element: HastElement): void {
    const diff = Boolean(
      this.options.lang && diffLanguages.has(this.options.lang),
    );
    const { mark, ins, del } = marksOf(this);
    const marked = mark.size > 0 || ins.size > 0 || del.size > 0;
    if (diff || marked) element.properties["data-diff"] = "";
    if (marked && !diff) element.properties["data-line-marks"] = "";
    const meta = fenceMetaTokens(this.options.meta?.__raw);
    const title = meta.find((token) => token.key === "title")?.value;
    // A label for the block, such as an Example's source tab.
    if (title) element.properties["data-title"] = title;
    // A whole included file the graph placed after its excerpt.
    if (meta.some((token) => token.key === "full-source"))
      element.properties["data-full-source"] = title ?? "";
  },
  line(
    this: LineTransformerContext,
    element: HastElement,
    lineNumber: number,
  ): void {
    const { mark, ins, del } = marksOf(this);
    if (mark.has(lineNumber)) element.properties["data-marked"] = "";
    if (ins.has(lineNumber)) element.properties["data-inserted"] = "";
    else if (del.has(lineNumber)) element.properties["data-deleted"] = "";
    if (!this.options.lang || !diffLanguages.has(this.options.lang)) return;

    const line = this.source.split(/\r?\n/)[lineNumber - 1] ?? "";
    if (line.startsWith("+") && !line.startsWith("+++")) {
      element.properties["data-inserted"] = "";
    } else if (line.startsWith("-") && !line.startsWith("---")) {
      element.properties["data-deleted"] = "";
    }
  },
};

/**
 * Astro loads fenced-code grammars lazily. MDX embeds TSX, but loading MDX by
 * itself leaves that embedded grammar unavailable and produces partially
 * highlighted imports and JSX. Preload TSX while preserving consumer-supplied
 * languages and transformers.
 */
export function cookbookShikiConfig(
  config: Record<string, unknown> | undefined,
): Record<string, unknown> {
  const languages = Array.isArray(config?.langs) ? [...config.langs] : [];
  const transformers = Array.isArray(config?.transformers)
    ? [...config.transformers]
    : [];
  const hasTsx = languages.some(
    (language) =>
      language === "tsx" ||
      (typeof language === "object" &&
        language !== null &&
        "name" in language &&
        language.name === "tsx"),
  );

  if (!transformers.includes(bashPlaceholderTransformer)) {
    transformers.push(bashPlaceholderTransformer);
  }
  if (!transformers.includes(diffLineTransformer)) {
    transformers.push(diffLineTransformer);
  }
  if (!transformers.includes(tastyModifiersTransformer)) {
    transformers.push(tastyModifiersTransformer);
  }

  return {
    ...config,
    langs: hasTsx ? languages : [...languages, "tsx"],
    theme: tastyCodeTheme,
    transformers,
  };
}

/**
 * Shiki performs the grammatical classification, while every emitted color
 * remains a reference to a Glaze-generated token owned by Tasty.
 */
const tastyCodeTheme = {
  name: "tasty-code",
  type: "light" as const,
  fg: foreground,
  bg: background,
  colors: {
    "editor.background": background,
    "editor.foreground": foreground,
  },
  settings: [
    {
      scope: [
        "comment",
        "comment.line",
        "comment.block",
        "punctuation.definition.comment",
      ],
      settings: { foreground: comment, fontStyle: "italic" },
    },
    {
      scope: [
        "keyword",
        "keyword.control",
        "keyword.other",
        "storage.type",
        "storage.modifier",
        "keyword.control.at-rule.tasty",
        "keyword.control.at-rule.media.tasty",
        "keyword.control.at-rule.media-type.tasty",
        "keyword.control.at-rule.starting.tasty",
        "keyword.control.state-alias.tasty",
      ],
      settings: { foreground: keyword },
    },
    {
      scope: [
        "string",
        "string.quoted",
        "string.template",
        "string.quoted.attribute-value.tasty",
        "string.unquoted.attribute-value.tasty",
      ],
      settings: { foreground: string },
    },
    {
      scope: [
        "support.constant.color.tasty-token",
        "support.constant.color.tasty-token.builtin",
        "constant.other.color.tasty-token",
        "constant.other.color.tasty",
        "constant.other.color.hex",
        "constant.other.color.rgb-value",
      ],
      settings: { foreground: token },
    },
    {
      scope: [
        "constant.numeric",
        "constant.numeric.tasty",
        "constant.numeric.custom-unit.tasty",
        "constant.numeric.css-with-unit",
        "constant.numeric.bare.tasty",
        "constant.numeric.css",
        "constant.numeric.keyframe-step.tasty",
        "constant.language.boolean.tasty",
      ],
      settings: { foreground: number },
    },
    {
      scope: [
        "support.type.property-name.tasty",
        "variable.other.constant.tasty",
        "entity.other.attribute-name.tsx",
        "entity.other.attribute-name.jsx",
      ],
      settings: { foreground: property },
    },
    {
      scope: ["variable", "variable.other"],
      settings: { foreground },
    },
    {
      scope: [
        "entity.name.function",
        "support.function",
        "support.function.misc.css",
        "entity.name.tag",
        "entity.name.tag.tsx",
        "support.class.component",
        "entity.name.type.tasty",
        "entity.name.tag.tasty",
      ],
      settings: { foreground: func },
    },
    {
      scope: [
        "support.constant.property-value.tasty",
        "support.constant.property-value.tasty-display",
        "support.constant.property-value.tasty-directional",
        "support.constant.property-value.tasty-preset",
        "support.constant.property-value.tasty-shape",
        "support.constant.property-value.tasty-scrollbar",
        "support.constant.property-value.tasty-state",
        "support.constant.property-value.tasty-cursor",
        "support.constant.property-value.tasty-overflow",
        "support.constant.property-value.tasty-position",
        "support.constant.property-value.tasty-flex",
        "support.constant.property-value.tasty-font",
        "support.constant.property-value.tasty-text",
        "support.constant.property-value.tasty-alignment",
        "support.constant.property-value.tasty-border-style",
        "support.constant.property-value.tasty-whitespace",
        "support.constant.property-value.tasty-global",
        "support.constant.property-value.tasty-transition",
        "support.constant.property-value.css-syntax",
        "entity.other.attribute-name",
        "entity.other.attribute-name.tasty",
        "entity.other.attribute-name.pseudo-class.tasty",
        "entity.other.attribute-name.pseudo-class.css",
        "entity.other.attribute-name.class.tasty",
        "entity.other.attribute-name.pseudo-element.css",
        "punctuation.definition.entity.css",
      ],
      settings: { foreground: value },
    },
    {
      scope: [
        "keyword.operator",
        "keyword.operator.logical.tasty",
        "keyword.operator.arithmetic.css",
        "keyword.operator.assignment",
        "keyword.operator.selector-affix.tasty",
        "keyword.operator.attribute-selector.tasty",
        "keyword.operator.comparison.tasty",
      ],
      settings: { foreground: operator },
    },
    {
      scope: [
        "punctuation.definition.string",
        "punctuation.separator",
        "punctuation.definition.block",
        "punctuation.definition.array",
        "punctuation.section",
        "punctuation.definition.auto-calc",
        "punctuation.definition.attribute-selector",
        "punctuation.definition.tag",
        "punctuation.definition.pseudo-class",
        "punctuation.definition.fallback",
        "meta.brace",
      ],
      settings: { foreground: punctuation },
    },
    {
      scope: ["keyword.control.at-rule", "entity.name.tag.class.css"],
      settings: { foreground: keyword },
    },
    {
      scope: ["support.type.property-name.css", "meta.property-name.css"],
      settings: { foreground: property },
    },
    {
      scope: ["punctuation.definition.inserted.diff"],
      settings: { foreground: inserted, fontStyle: "bold" },
    },
    {
      scope: ["punctuation.definition.deleted.diff"],
      settings: { foreground: deleted, fontStyle: "bold" },
    },
  ],
};

// Astro executes integrations and page modules in separate module graphs.
// Share server-only transformer functions without serializing them into pages.
const sharedShiki = globalThis as typeof globalThis & {
  __tenphiCookbookShiki?: Record<string, unknown>;
};
export function configureCodeHighlighting(config: Record<string, unknown>) {
  sharedShiki.__tenphiCookbookShiki = config;
}
export function codeGroupHighlighting() {
  return sharedShiki.__tenphiCookbookShiki ?? cookbookShikiConfig(undefined);
}
