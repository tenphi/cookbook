import { describe, expect, it } from "vitest";
import {
  extractCodeRegion,
  fenceLineMarks,
  fenceLineRange,
  fenceMetaTokens,
} from "./code-fence.js";

describe("code fence meta", () => {
  it("reads quoted, braced and bare values, ranges and flags", () => {
    expect(
      fenceMetaTokens(
        `file="./a b.ts" region='hover' {1,3-4} ins={2} title="Say \\"hi\\"" full showLineNumbers`,
      ),
    ).toEqual([
      { raw: 'file="./a b.ts"', key: "file", value: "./a b.ts" },
      { raw: "region='hover'", key: "region", value: "hover" },
      { raw: "{1,3-4}", value: "1,3-4" },
      { raw: "ins={2}", key: "ins", value: "2" },
      { raw: 'title="Say \\"hi\\""', key: "title", value: 'Say "hi"' },
      { raw: "full", key: "full" },
      { raw: "showLineNumbers", key: "showLineNumbers" },
    ]);
    expect(fenceMetaTokens("lang=ts")).toEqual([
      { raw: "lang=ts", key: "lang", value: "ts" },
    ]);
    expect(fenceMetaTokens("")).toEqual([]);
    expect(fenceMetaTokens(null)).toEqual([]);
  });

  it("reads line ranges and rejects anything else", () => {
    expect(fenceLineRange("1,4-6", 10)).toEqual([1, 4, 5, 6]);
    expect(fenceLineRange(" 2 - 3 ", 10)).toEqual([2, 3]);
    expect(fenceLineRange("0", 10)).toBeUndefined();
    expect(fenceLineRange("4-2", 10)).toBeUndefined();
    expect(fenceLineRange("hover", 10)).toBeUndefined();
  });

  it("stops a range at the code's last line", () => {
    expect(fenceLineRange("2-99999999", 4)).toEqual([2, 3, 4]);
    expect(fenceLineRange("9", 4)).toEqual([]);
  });

  it("collects marked, inserted and deleted lines", () => {
    const marks = fenceLineMarks(
      'title="x" {1} mark={2-3} ins={4} del={5,7} ins="bad"',
      8,
    );
    expect([...marks.mark]).toEqual([1, 2, 3]);
    expect([...marks.ins]).toEqual([4]);
    expect([...marks.del]).toEqual([5, 7]);
  });
});

describe("code regions", () => {
  const source = [
    'import { tasty } from "@tenphi/tasty";',
    "",
    "export const Field = tasty({",
    "  styles: {",
    "    // #region hover",
    "    fill: { hovered: '#blue.12' },",
    "",
    "    label: `a ${'`'}backtick`,",
    "    // #endregion hover",
    "  },",
    "});",
    "",
  ].join("\n");

  it("takes a named region without markers, edge blank lines or shared indentation", () => {
    expect(extractCodeRegion(source, "hover")).toEqual({
      code: "fill: { hovered: '#blue.12' },\n\nlabel: `a ${'`'}backtick`,",
    });
  });

  it("takes the whole file without its markers", () => {
    expect(extractCodeRegion(source)).toEqual({
      code: [
        'import { tasty } from "@tenphi/tasty";',
        "",
        "export const Field = tasty({",
        "  styles: {",
        "    fill: { hovered: '#blue.12' },",
        "",
        "    label: `a ${'`'}backtick`,",
        "  },",
        "});",
      ].join("\n"),
    });
  });

  it.each([
    ["// #region a", "// #endregion a"],
    ["# #region a", "# #endregion"],
    ["#region a", "#endregion a"],
    ["/* #region a */", "/* #endregion a */"],
    ["<!-- #region a -->", "<!-- #endregion a -->"],
    ["{/* #region a */}", "{/* #endregion a */}"],
    ["-- #region a", "-- #endregion a"],
    ["; #region a", "; #endregion"],
    ["% #region a", "% #endregion"],
    ["' #region a", "' #endregion"],
  ])("reads %s … %s markers", (start, end) => {
    expect(
      extractCodeRegion(`before\n${start}\ninside\r\n${end}\nafter\n`, "a"),
    ).toEqual({ code: "inside" });
  });

  it("drops nested markers from an outer region and keeps inner regions readable", () => {
    const nested = [
      "// #region outer",
      "one",
      "  // #region inner",
      "  two",
      "  // #endregion inner",
      "// #endregion outer",
    ].join("\n");
    expect(extractCodeRegion(nested, "outer")).toEqual({
      code: "one\n  two",
    });
    expect(extractCodeRegion(nested, "inner")).toEqual({ code: "two" });
  });

  it("names the available regions when one is missing", () => {
    expect(extractCodeRegion(source, "focus")).toEqual({
      error: {
        kind: "missing",
        message: "no region is named focus; regions: hover",
      },
    });
  });

  it("rejects a repeated region name", () => {
    const repeated =
      "// #region a\nx\n// #endregion\n// #region a\ny\n// #endregion";
    expect(extractCodeRegion(repeated, "a")).toEqual({
      error: { kind: "ambiguous", message: "more than one region is named a" },
    });
  });

  it("reports unbalanced markers with their line", () => {
    expect(extractCodeRegion("x\n// #region a\ny", "a")).toEqual({
      error: {
        kind: "unbalanced",
        line: 2,
        message: "#region a is never closed",
      },
    });
    expect(extractCodeRegion("// #endregion a\n")).toEqual({
      error: {
        kind: "unbalanced",
        line: 1,
        message: "#endregion a has no #region before it",
      },
    });
    expect(
      extractCodeRegion("// #region a\n// #region b\n// #endregion a\n"),
    ).toEqual({
      error: {
        kind: "unbalanced",
        line: 3,
        message: "#endregion a closes #region b from line 2",
      },
    });
  });

  it.each([
    ["// #region Hover state", "// #endregion"],
    ["#region Hover state", "#endregion Hover state"],
    ["/* #region Hover state */", "/* #endregion Hover state */"],
    ["<!-- #region Hover state -->", "<!-- #endregion -->"],
  ])("reads names with spaces in %s … %s", (start, end) => {
    const source = `before\n${start}\ninside\n${end}\nafter\n`;
    expect(extractCodeRegion(source, "Hover state")).toEqual({
      code: "inside",
    });
    expect(extractCodeRegion(source)).toEqual({
      code: "before\ninside\nafter",
    });
  });

  it("leaves text that only mentions a region alone", () => {
    const text =
      '# Region overview\n\nconst marker = "#region a";\n// see #region docs below';
    expect(extractCodeRegion(text)).toEqual({ code: text });
    const css =
      "#region-nav {\n  color: red;\n}\n#region.active {}\n#region > a {}\n#region:hover {}\n#region a {}";
    expect(extractCodeRegion(css)).toEqual({ code: css });
  });

  it("needs a comment for a marker where #region is code", () => {
    const ts = 'class Store {\n  #region = "us-east-1";\n  #region\n}';
    expect(extractCodeRegion(ts, undefined, "store.ts")).toEqual({ code: ts });
    const css =
      "#region h1,\n#region h2 {\n  margin: 0;\n}\n#region\n{\n  color: red;\n}";
    expect(extractCodeRegion(css, undefined, "nav.css")).toEqual({ code: css });
    expect(
      extractCodeRegion("// #region a\nx\n// #endregion a\n", "a", "a.ts"),
    ).toEqual({ code: "x" });
    expect(
      extractCodeRegion(
        "/* #region a */\nx {}\n/* #endregion */\n",
        "a",
        "a.css",
      ),
    ).toEqual({ code: "x {}" });
    expect(
      extractCodeRegion("#region a\nx = 1\n#endregion a\n", "a", "a.py"),
    ).toEqual({ code: "x = 1" });
  });

  it("reads only a web file's own comments as markers", () => {
    for (const [source, file] of [
      [
        "const targets = [\n  '#region header',\n  '#region footer',\n];",
        "a.ts",
      ],
      ["$ids: (\n  '#region nav'\n);", "a.scss"],
      ["<style>\n#region\n{ fill: red }\n</style>", "icon.svg"],
      ["#region is a word here.\n\n-- #region too", "notes.md"],
    ])
      expect(extractCodeRegion(source!, undefined, file)).toEqual({
        code: source,
      });
    expect(
      extractCodeRegion(
        "<!-- #region a -->\nText\n<!-- #endregion -->",
        "a",
        "a.md",
      ),
    ).toEqual({ code: "Text" });
    expect(
      extractCodeRegion(
        "{/* #region a */}\n<b />\n{/* #endregion */}",
        "a",
        "a.jsx",
      ),
    ).toEqual({ code: "<b />" });
  });

  it("names a marker that is code in a web file", () => {
    expect(
      extractCodeRegion("#region a\nx\n// #endregion a\n", undefined, "a.ts"),
    ).toEqual({
      error: expect.objectContaining({
        kind: "unbalanced",
        message: expect.stringContaining(
          "line 1 is code: a marker here needs a comment",
        ),
      }),
    });
    expect(
      extractCodeRegion("#region a\nx\n#endregion a\n", "a", "a.ts"),
    ).toEqual({
      error: expect.objectContaining({
        kind: "missing",
        message: expect.stringContaining("line 1 is code"),
      }),
    });
  });
});
