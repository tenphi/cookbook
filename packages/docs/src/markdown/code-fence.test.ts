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
    expect(fenceLineRange("1,4-6")).toEqual([1, 4, 5, 6]);
    expect(fenceLineRange(" 2 - 3 ")).toEqual([2, 3]);
    expect(fenceLineRange("0")).toBeUndefined();
    expect(fenceLineRange("4-2")).toBeUndefined();
    expect(fenceLineRange("hover")).toBeUndefined();
  });

  it("collects marked, inserted and deleted lines", () => {
    const marks = fenceLineMarks(
      'title="x" {1} mark={2-3} ins={4} del={5,7} ins="bad"',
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

  it("leaves text that only mentions a region alone", () => {
    const text =
      '# Region overview\n\nconst marker = "#region a";\n// see #region docs below';
    expect(extractCodeRegion(text)).toEqual({ code: text });
  });
});
