import { describe, expect, it } from "vitest";
import {
  contrastRatioFromLuminance,
  glaze,
  okhslToLinearSrgb,
  relativeLuminanceFromLinearRgb,
  variantToOkhsl,
} from "@tenphi/glaze";
import { resolveDocsTheme } from "./index.js";
import { tastyTokens } from "./tasty-config.js";
import validationConfig from "../tasty.config.js";

const DARK_STATE =
  "theme=dark | (@media(prefers-color-scheme: dark) & :not([data-theme]))";
const HIGH_CONTRAST_STATE =
  "contrast=more | (@media(prefers-contrast: more) & :not([data-contrast]))";
const HAIRLINE_STATE = `@media(resolution >= 2dppx) & !(${HIGH_CONTRAST_STATE})`;

describe("Glaze theme adapter", () => {
  it("registers specialized typography and keeps it linked to customized base roles", () => {
    const theme = resolveDocsTheme({
      presets: {
        body: {
          fontFamily: "Georgia, serif",
          fontStyle: "italic",
          fontWeight: 500,
        },
        h1: { lineHeight: 1.2 },
        code: { fontFamily: "Acme Mono", boldFontWeight: 700 },
        "hero-title": { fontSize: "4rem" },
      },
    });
    for (const name of Object.keys(theme.presets))
      expect(validationConfig.presets).toContain(name);
    expect(theme.presets["hero-title"]).toMatchObject({
      fontSize: "4rem",
      lineHeight: "var(--h1-line-height)",
      fontFamily: "var(--h1-font-family)",
    });
    expect(theme.presets.prose).toMatchObject({
      fontSize: "1.025rem",
      fontWeight: "var(--body-font-weight)",
      fontStyle: "var(--body-font-style, var(--default-font-style))",
    });
    expect(theme.presets["inline-code"]).toMatchObject({
      fontSize: "0.875em",
      fontFamily: "var(--code-font-family)",
      boldFontWeight: "var(--code-bold-font-weight)",
    });
    expect(theme.presets["control-label"]).toMatchObject({
      fontSize: "0.75rem",
      lineHeight: 1.4,
      letterSpacing: "0.06em",
      textTransform: "uppercase",
      fontFamily: "var(--small-font-family)",
      boldFontWeight: "var(--small-bold-font-weight)",
    });
  });

  it("keeps reading text near the tone boundary with only slightly softer headings", () => {
    for (const theme of [
      resolveDocsTheme(),
      resolveDocsTheme({
        brand: { from: "#2f5bff" },
        palette: {
          surface: { tone: 98, saturation: 0.05 },
          text: { base: "surface", tone: 0, saturation: 0 },
          heading: { base: "surface", tone: [4, 0], saturation: 0 },
        },
      }),
    ]) {
      const lightText = readingLuminance(theme.colors.text.light!);
      const lightHeading = readingLuminance(theme.colors.heading.light!);
      const darkText = readingLuminance(theme.colors.text.dark!);
      const darkHeading = readingLuminance(theme.colors.heading.dark!);
      expect(lightText).toBeGreaterThan(0);
      expect(lightText).toBeLessThan(0.015);
      expect(lightHeading).toBeGreaterThan(lightText);
      expect(lightHeading - lightText).toBeLessThan(0.01);
      expect(darkText).toBeLessThan(1);
      expect(darkText).toBeGreaterThan(0.85);
      expect(darkHeading).toBeLessThan(darkText);
      expect(darkText - darkHeading).toBeLessThan(0.12);
      for (const role of ["text", "heading"] as const) {
        expect(readingLuminance(theme.colors[role].lightContrast!)).toBe(0);
        expect(readingLuminance(theme.colors[role].darkContrast!)).toBeCloseTo(
          1,
        );
      }
      expect(theme.colorTokens["#heading"]).toBeDefined();
    }
  });

  it("preserves custom text seeds and lets headings inherit or override them", () => {
    const text = "#303845";
    const literal = resolveDocsTheme({ palette: { text } });
    const declaration = resolveDocsTheme({ palette: { text: { from: text } } });
    const customized = resolveDocsTheme({
      palette: { text, heading: { from: "#202532" } },
    });
    expect(literal.colors.text).toEqual(declaration.colors.text);
    expect(literal.colors.heading).toEqual(literal.colors.text);
    expect(readingLuminance(literal.colors.text.light!)).toBeCloseTo(
      readingLuminance(text),
      4,
    );
    expect(customized.colors.text).toEqual(literal.colors.text);
    expect(customized.colors.heading).not.toEqual(literal.colors.heading);
    expect(readingLuminance(customized.colors.heading.light!)).toBeCloseTo(
      readingLuminance("#202532"),
      4,
    );
  });

  it("resolves Glaze declarations and contrast floors in every appearance mode", () => {
    const theme = resolveDocsTheme({
      brand: {
        from: "#315efb",
        contrast: { apca: [45, 60] },
      },
      palette: {
        surface: { tone: 98, saturation: 0.05 },
        text: {
          base: "surface",
          tone: "-10",
          saturation: 0,
          contrast: { wcag: [7, 10] },
        },
        "text-soft": {
          base: "surface",
          tone: "-10",
          saturation: 0.05,
          contrast: { wcag: [4.5, 7] },
        },
      },
    });
    expect(theme.diagnostics).toEqual([]);
    for (const mode of [
      "light",
      "dark",
      "lightContrast",
      "darkContrast",
    ] as const) {
      const minimum = mode.includes("Contrast") ? 60 : 45;
      expect(theme.contrast[mode]).toBeGreaterThanOrEqual(minimum - 0.05);
      const surface = colorLuminance(theme.colors.surface[mode]!);
      const text = colorLuminance(theme.colors.text[mode]!);
      const textSoft = colorLuminance(theme.colors["text-soft"][mode]!);
      expect(contrastRatioFromLuminance(text, surface)).toBeGreaterThanOrEqual(
        (mode.includes("Contrast") ? 10 : 7) - 0.01,
      );
      expect(
        contrastRatioFromLuminance(textSoft, surface),
      ).toBeGreaterThanOrEqual((mode.includes("Contrast") ? 7 : 4.5) - 0.01);
    }
    const alternate = resolveDocsTheme({
      brand: { from: "#d97706" },
      palette: { surface: { tone: 98, saturation: 0.05 } },
    });
    for (const mode of [
      "light",
      "dark",
      "lightContrast",
      "darkContrast",
    ] as const) {
      expect(alternate.colors.surface[mode]).not.toBe(
        theme.colors.surface[mode],
      );
    }
  });
  it("inherits the brand for relative palette roles without a surface declaration", () => {
    const palette = {
      text: {
        base: "surface",
        tone: "-10",
        saturation: 0.5,
        contrast: { wcag: [7, 10] },
      },
      info: { tone: 55, saturation: 1 },
    } as const;
    const blue = resolveDocsTheme({
      brand: { from: "#315efb" },
      palette,
    });
    const orange = resolveDocsTheme({
      brand: { from: "#d97706" },
      palette,
    });
    const defaults = resolveDocsTheme();
    const literalSurface = resolveDocsTheme({
      brand: { from: "#315efb" },
      palette: { surface: "#f3eaff" },
    });
    const literalSurfaceWithRelativeText = resolveDocsTheme({
      brand: { from: "#315efb" },
      palette: { surface: "#f3eaff", text: palette.text },
    });
    expect(blue.diagnostics).toEqual([]);
    expect(Object.keys(blue.colorTokens["#info"]!)).toHaveLength(4);
    for (const [index, mode] of (
      ["light", "dark", "lightContrast", "darkContrast"] as const
    ).entries()) {
      expect(blue.colors.surface[mode]).toBe(defaults.colors.surface[mode]);
      expect(orange.colors.surface[mode]).toBe(defaults.colors.surface[mode]);
      expect(literalSurfaceWithRelativeText.colors.surface[mode]).toBe(
        literalSurface.colors.surface[mode],
      );
      expect(literalSurfaceWithRelativeText.colors["surface-2"][mode]).toBe(
        literalSurface.colors["surface-2"][mode],
      );
      expect(literalSurfaceWithRelativeText.colors["surface-3"][mode]).toBe(
        literalSurface.colors["surface-3"][mode],
      );
      expect(blue.colors.text[mode]).not.toBe(orange.colors.text[mode]);
      expect(Object.values(blue.colorTokens["#info"]!)[index]).not.toBe(
        Object.values(orange.colorTokens["#info"]!)[index],
      );
      const minimum = mode.includes("Contrast") ? 10 : 7;
      expect(
        contrastRatioFromLuminance(
          colorLuminance(blue.colors.text[mode]!),
          colorLuminance(blue.colors.surface[mode]!),
        ),
      ).toBeGreaterThanOrEqual(minimum - 0.01);
    }
  });
  it("keeps an absolute surface hue across its elevation ramp", () => {
    const theme = resolveDocsTheme({
      brand: { from: "#d97706" },
      palette: {
        surface: { hue: 210, tone: 98, saturation: 0.5 },
        text: { base: "surface", tone: "-10", saturation: 0.5 },
      },
    });
    for (const mode of [
      "light",
      "dark",
      "lightContrast",
      "darkContrast",
    ] as const) {
      const surfaceHue = colorHue(theme.colors.surface[mode]!);
      expect(colorHue(theme.colors["surface-2"][mode]!)).toBeCloseTo(
        surfaceHue,
      );
      expect(colorHue(theme.colors["surface-3"][mode]!)).toBeCloseTo(
        surfaceHue,
      );
    }
  });
  it("accepts declarations for header, underlay, and status roles", () => {
    const theme = resolveDocsTheme({
      brand: { hue: 266, saturation: 68, tone: 48 },
      palette: {
        surface: { tone: 98, saturation: 0.05 },
        header: { base: "surface", tone: "+0", opacity: 0.7 },
        overlay: { tone: 0, saturation: 0, opacity: 0.5 },
        info: { hue: 230, tone: 55, saturation: 1 },
      },
    });
    for (const role of ["#header", "#overlay", "#info", "#info-text"]) {
      expect(Object.values(theme.colorTokens[role]!)).toHaveLength(4);
    }
    expect(Object.values(theme.colorTokens["#header"]!)).toEqual(
      Array(4).fill(expect.stringMatching(/ \/ 0\.7\)$/)),
    );
    expect(Object.values(theme.colorTokens["#overlay"]!)).toEqual(
      Array(4).fill("oklch(0 0 0 / 0.5)"),
    );
  });
  it("resolves customized status palettes in all four appearance modes", () => {
    const defaults = resolveDocsTheme();
    const custom = resolveDocsTheme({
      palette: {
        info: "#9333ea",
        success: "#0891b2",
        warning: "#ea580c",
        danger: "#be123c",
      },
    });
    expect(custom.diagnostics).toEqual([]);
    for (const role of ["info", "success", "warning", "danger"]) {
      for (const suffix of ["", "-text", "-surface"]) {
        const colors = custom.colorTokens[`#${role}${suffix}`];
        expect(Object.keys(colors!)).toHaveLength(4);
        expect(Object.values(colors!)).toEqual(
          Array(4).fill(expect.stringMatching(/^oklch\(/)),
        );
        expect(colors).not.toEqual(defaults.colorTokens[`#${role}${suffix}`]);
      }
    }
  });
  it("resolves a customizable translucent header in every appearance mode", () => {
    const defaults = resolveDocsTheme();
    const custom = resolveDocsTheme({ palette: { header: "#f3eaff" } });
    const inherited = resolveDocsTheme({ palette: { surface: "#f3eaff" } });
    const colors = custom.colorTokens["#header"]!;
    expect(Object.keys(colors)).toHaveLength(4);
    expect(Object.values(colors)).toEqual(
      Array(4).fill(expect.stringMatching(/ \/ 0\.7\)$/)),
    );
    expect(colors).not.toEqual(defaults.colorTokens["#header"]);
    expect(colors).toEqual(inherited.colorTokens["#header"]);
  });

  it("keeps the existing color seed for attribute-only declarations", () => {
    const base = resolveDocsTheme({ palette: { surface: "#f3eaff" } });
    const custom = resolveDocsTheme({
      palette: {
        surface: "#f3eaff",
        header: { opacity: 0.8 },
        text: { contrast: { apca: [75, 90] } },
      },
    });
    for (const mode of [
      "light",
      "dark",
      "lightContrast",
      "darkContrast",
    ] as const) {
      expect(custom.colors.text[mode]).toBe(base.colors.text[mode]);
    }
    expect(Object.values(custom.colorTokens["#header"]!)).toEqual(
      Object.values(base.colorTokens["#header"]!).map((color) =>
        color.replace("/ 0.7)", "/ 0.8)"),
      ),
    );
  });

  it("keeps underlays black in all modes and honors a custom fixed seed", () => {
    const defaults = resolveDocsTheme();
    expect(Object.values(defaults.colorTokens["#overlay"]!)).toEqual(
      Array(4).fill("oklch(0 0 0 / 0.5)"),
    );
    const custom = resolveDocsTheme({ palette: { overlay: "#131025" } });
    const colors = Object.values(custom.colorTokens["#overlay"]!);
    expect(colors).toHaveLength(4);
    for (const color of colors) {
      expect(color).not.toBe("oklch(0 0 0 / 0.5)");
      expect(color).toMatch(/ \/ 0\.5\)$/);
      expect(colorLuminance(color)).toBeLessThan(0.03);
    }
  });

  it("emits all appearance modes at the configured APCA floors", () => {
    const theme = resolveDocsTheme({
      brand: { from: "#315efb", contrast: { apca: 45 } },
    });
    expect(theme.diagnostics).toEqual([]);
    expect(theme.contrast.light).toBeGreaterThanOrEqual(44.95);
    expect(theme.contrast.dark).toBeGreaterThanOrEqual(44.95);
    expect(theme.contrast.lightContrast).toBeGreaterThanOrEqual(59.95);
    expect(theme.contrast.darkContrast).toBeGreaterThanOrEqual(59.95);
    const tokens = tastyTokens(theme);
    expect(Object.values(tokens["#surface"] ?? {})).toEqual(
      expect.arrayContaining([
        theme.colors.surface.dark,
        theme.colors.surface.light,
        theme.colors.surface.darkContrast,
        theme.colors.surface.lightContrast,
      ]),
    );
    expect(Object.values(tokens["#text"] ?? {})).toEqual(
      expect.arrayContaining([
        theme.colors.text.dark,
        theme.colors.text.light,
        theme.colors.text.darkContrast,
        theme.colors.text.lightContrast,
      ]),
    );
    expect(theme.colors["surface-2"].light).toBe("oklch(0.9789 0 0)");
    expect(theme.colors["surface-3"].light).toBe("oklch(0.9581 0 0)");
    expect(theme.colors["surface-2"].dark).toBe("oklch(0.2708 0.0003 0)");
    expect(theme.colors["surface-3"].dark).toBe("oklch(0.287 0.0003 0)");
    for (const [name, states] of Object.entries(tokens).filter(([name]) =>
      name.startsWith("#"),
    )) {
      // The hairline arms of the border colors have their own test.
      const colorStates = schemeStates(states);
      expect(name).not.toBe("#current");
      expect(Object.keys(colorStates)).toHaveLength(4);
      expect(Object.values(colorStates)).toEqual(
        expect.arrayContaining([
          expect.stringMatching(/^oklch\(/),
          expect.stringMatching(/^oklch\(/),
          expect.stringMatching(/^oklch\(/),
          expect.stringMatching(/^oklch\(/),
        ]),
      );
      expect(Object.values(colorStates).join(" ")).not.toContain("color-mix");
      const highContrastStates = Object.keys(colorStates).filter((state) =>
        state.includes("contrast=more"),
      );
      expect(highContrastStates).toHaveLength(2);
      expect(highContrastStates).toEqual(
        expect.arrayContaining([
          expect.stringContaining(
            "@media(prefers-contrast: more) & :not([data-contrast])",
          ),
          expect.stringContaining("theme=dark"),
        ]),
      );
    }
    const borderStates = schemeStates(tokens["#border"]);
    const lightHighContrast = Object.keys(borderStates).find(
      (state) =>
        state.includes("contrast=more") && !state.includes("theme=dark"),
    );
    const dark = Object.keys(borderStates).find(
      (state) =>
        state.includes("theme=dark") && !state.includes("contrast=more"),
    );
    const darkHighContrast = Object.keys(borderStates).find(
      (state) =>
        state.includes("theme=dark") && state.includes("contrast=more"),
    );
    expect(lightHighContrast).toBeDefined();
    expect(dark).toBeDefined();
    expect(darkHighContrast).toBeDefined();
    expect(borderStates[lightHighContrast ?? ""]).not.toBe(borderStates[""]);
    expect(borderStates[darkHighContrast ?? ""]).not.toBe(
      borderStates[dark ?? ""],
    );
    const brandStates = tokens["#accent-surface"] as Record<string, string>;
    for (const tokenName of ["#border", "#border-strong"] as const) {
      const borderRoleStates = schemeStates(tokens[tokenName]);
      for (const [state, border] of Object.entries(borderRoleStates)) {
        const brandColor = brandStates[state];
        expect(brandColor).toBeDefined();
        const saturationRatio =
          colorSaturation(border) / colorSaturation(brandColor ?? "#315efb");
        // Borders carry about one eighth of the brand saturation.
        expect(saturationRatio).toBeGreaterThanOrEqual(0.1);
        expect(saturationRatio).toBeLessThanOrEqual(0.15);
      }
    }
    expect(tokens).toHaveProperty("#surface-2-hover");
    expect(tokens).toHaveProperty("#surface-2-pressed");
    expect(tokens).toHaveProperty("#surface-3-hover");
    expect(tokens).toHaveProperty("#surface-3-pressed");
    expect(tokens).toHaveProperty("#accent-surface-subtle");
    expect(tokens).toHaveProperty("#orange-surface");
    expect(tokens).toHaveProperty("#green-text");
    expect(tokens).toHaveProperty("#blue");
    expect(tokens).toHaveProperty("#purple-surface");
    expect(tokens).toHaveProperty("#red-text");
    expect(tokens).toHaveProperty("#syntax-bg");
    expect(tokens).toHaveProperty("#syntax-text");
    expect(tokens).toHaveProperty("#syntax-comment");
    expect(tokens).toHaveProperty("#syntax-keyword");
    expect(tokens).toHaveProperty("#syntax-string");
    expect(tokens).toHaveProperty("#syntax-token");
    expect(tokens).toHaveProperty("#syntax-property");
    expect(tokens).toHaveProperty("#syntax-number");
    expect(tokens).toHaveProperty("#syntax-function");
    expect(tokens).toHaveProperty("#syntax-value");
    expect(tokens).toHaveProperty("#syntax-operator");
    const syntaxKeywordStates = tokens["#syntax-keyword"] as Record<
      string,
      string
    >;
    expect(syntaxKeywordStates[""]).not.toBe(
      syntaxKeywordStates[
        "contrast=more | (@media(prefers-contrast: more) & :not([data-contrast]))"
      ],
    );
    const syntaxDark = Object.keys(syntaxKeywordStates).find(
      (state) =>
        state.includes("theme=dark") && !state.includes("contrast=more"),
    );
    const syntaxDarkHighContrast = Object.keys(syntaxKeywordStates).find(
      (state) =>
        state.includes("theme=dark") && state.includes("contrast=more"),
    );
    expect(syntaxDark).toBeDefined();
    expect(syntaxDarkHighContrast).toBeDefined();
    expect(syntaxKeywordStates[syntaxDark ?? ""]).not.toBe(
      syntaxKeywordStates[syntaxDarkHighContrast ?? ""],
    );
    const syntaxBackgroundStates = tokens["#syntax-bg"] as Record<
      string,
      string
    >;
    for (const [state, background] of Object.entries(syntaxBackgroundStates)) {
      const requiredRatio = state.includes("contrast=more") ? 7 : 4.5;
      for (const tokenName of [
        "#syntax-text",
        "#syntax-comment",
        "#syntax-punctuation",
        "#syntax-keyword",
        "#syntax-string",
        "#syntax-token",
        "#syntax-property",
        "#syntax-number",
        "#syntax-function",
        "#syntax-value",
        "#syntax-operator",
      ]) {
        const syntaxStates = tokens[tokenName] as Record<string, string>;
        const tokenRequiredRatio =
          tokenName === "#syntax-punctuation" && requiredRatio < 6
            ? 6
            : requiredRatio;
        expect(
          contrastRatioFromLuminance(
            colorLuminance(syntaxStates[state] ?? ""),
            colorLuminance(background),
          ),
        ).toBeGreaterThanOrEqual(tokenRequiredRatio - 0.01);
      }
    }
    for (const tokenName of [
      "#syntax-keyword",
      "#syntax-string",
      "#syntax-token",
      "#syntax-property",
      "#syntax-number",
      "#syntax-function",
      "#syntax-value",
      "#syntax-operator",
    ]) {
      const syntaxStates = tokens[tokenName] as Record<string, string>;
      for (const color of Object.values(syntaxStates)) {
        expect(colorSaturation(color)).toBeGreaterThanOrEqual(0.8);
      }
    }
    expect(tokens.$radius).toBe("8px");
    expect(tokens["$card-radius"]).toBe("16px");
    expect(tokens["$layout-width"]).toBe("87.5rem");
    expect(theme.presets.body?.fontFamily).toContain("'Onest Variable'");
    expect(theme.presets.heading?.fontFamily).toContain("'Onest Variable'");
    expect(theme.presets.code?.fontFamily).toContain(
      "'JetBrains Mono Variable'",
    );
    expect(theme.presets.body?.lineHeight).toBe(1.65);
    expect(theme.presets.body?.fontWeight).toBe(400);
    expect(theme.presets.body?.letterSpacing).toBe("0");
    expect(theme.presets.body?.boldFontWeight).toBe(640);
    expect(theme.presets.heading?.fontWeight).toBe(610);
    expect(theme.presets.heading?.letterSpacing).toBe("-0.006em");
    expect(theme.presets.heading?.boldFontWeight).toBe(720);
    expect(theme.presets.h1?.letterSpacing).toBe("-0.015em");
    expect(theme.presets.h2?.letterSpacing).toBe("-0.01em");
    expect(theme.presets.h3?.letterSpacing).toBe("-0.006em");
    expect(theme.presets.h4?.letterSpacing).toBe("-0.003em");
    expect(theme.presets.h5?.letterSpacing).toBe("0");
    expect(theme.presets.h6?.letterSpacing).toBe("0");
    expect(theme.presets).not.toHaveProperty("strong");
    expect(theme.presets.navigation?.fontSize).toBe("0.9375rem");
    expect(theme.presets.navigation?.fontWeight).toBe(450);
    expect(theme.colors.shadow.light).toMatch(/^oklch\(/);
    expect(theme.colors.shadow.dark).toMatch(/^oklch\(/);
    expect(theme.colors.shadow.dark).not.toBe(theme.colors.shadow.light);
  });

  it("resolves Tasty tokens and typography presets into the shared theme", () => {
    const theme = resolveDocsTheme({
      palette: { surface: "#fffdf8", text: "#202020" },
      tokens: {
        $radius: "4px",
        "$card-radius": "10px",
        "$border-width": "2px",
        "$layout-width": "72rem",
        "$project-space": "3rem",
      },
      presets: {
        body: { fontFamily: "Inter, sans-serif" },
        heading: { fontFamily: "Newsreader, serif", fontWeight: 600 },
      },
    });

    expect(theme.tokens.$radius).toBe("4px");
    expect(theme.presets.body?.fontFamily).toBe("Inter, sans-serif");
    expect(theme.presets.heading?.fontFamily).toBe("Newsreader, serif");
    expect(theme.presets.h1?.fontFamily).toBe("var(--heading-font-family)");
    const tokens = tastyTokens(theme);
    expect(tokens.$radius).toBe("4px");
    expect(tokens["$card-radius"]).toBe("10px");
    expect(tokens["$border-width"]).toBe("2px");
    expect(tokens["$layout-width"]).toBe("72rem");
    expect(tokens["$project-space"]).toBe("3rem");
  });

  it("draws borders as a hairline on dense screens, outside high contrast", () => {
    const dark = DARK_STATE;
    const hairlineDark = `${HAIRLINE_STATE} & ${dark}`;
    const theme = resolveDocsTheme();
    const tokens = tastyTokens(theme);
    // The renderer's width and the palette's border colors are written in two
    // packages: both must use this same state.
    expect(tokens["$border-width"]).toEqual({
      "": "1px",
      [HAIRLINE_STATE]: "0.5px",
    });
    const surface = tokens["#surface"] as Record<string, string>;
    for (const name of ["#border", "#border-strong"] as const) {
      const border = tokens[name] as Record<string, string>;
      expect(Object.keys(border)).toEqual([
        "",
        dark,
        HIGH_CONTRAST_STATE,
        `${dark} & ${HIGH_CONTRAST_STATE}`,
        HAIRLINE_STATE,
        hairlineDark,
      ]);
      // A quarter more tone reads as about a quarter more contrast in light
      // and dark: a thin line that stays as visible, not a darker one.
      for (const [regular, hairline, base] of [
        [border[""], border[HAIRLINE_STATE], surface[""]],
        [border[dark], border[hairlineDark], surface[dark]],
      ]) {
        const contrast = (color = "") =>
          contrastRatioFromLuminance(
            readingLuminance(color),
            readingLuminance(base ?? ""),
          ) - 1;
        const gain = contrast(hairline) / contrast(regular);
        expect(gain, name).toBeGreaterThan(1.15);
        expect(gain, name).toBeLessThan(1.45);
      }
    }
    const withHairline = Object.keys(tokens).filter((name) =>
      Object.keys(tokens[name] as object).includes(HAIRLINE_STATE),
    );
    expect(withHairline.sort()).toEqual([
      "#border",
      "#border-strong",
      "$border-width",
    ]);

    // A site's own width is drawn everywhere, with the regular border colors.
    const fixed = tastyTokens(
      resolveDocsTheme({ tokens: { "$border-width": "1px" } }),
    );
    expect(fixed["$border-width"]).toBe("1px");
    expect(Object.keys(fixed["#border"] as object)).toHaveLength(4);
    expect(Object.keys(fixed["#border-strong"] as object)).toHaveLength(4);
  });

  it("applies font roles before explicit preset overrides", () => {
    const theme = resolveDocsTheme({
      fonts: {
        body: "Inter",
        heading: "Newsreader",
        code: { family: "Acme Mono", files: [{ src: "/fonts/acme.woff2" }] },
      },
      presets: {
        heading: { fontFamily: "Georgia, serif", fontStyle: "italic" },
      },
    });
    expect(theme.presets.body?.fontFamily).toBe(
      "'Inter', system-ui, sans-serif",
    );
    expect(theme.presets.navigation?.fontFamily).toBe(
      "var(--body-font-family)",
    );
    expect(theme.presets.heading?.fontFamily).toBe("Georgia, serif");
    expect(theme.presets.heading?.fontStyle).toBe("italic");
    expect(theme.presets.h1?.fontFamily).toBe("var(--heading-font-family)");
    expect(theme.presets.code?.fontFamily).toBe(
      "'Acme Mono', ui-monospace, monospace",
    );
  });

  it("builds restrained surface colors in two-tone steps", () => {
    const theme = resolveDocsTheme({
      palette: { surface: "#fcfcff" },
    });

    expect(theme.colors.surface.light).toBe("oklch(0.9919 0.004 286.33)");
    expect(theme.colors["surface-2"].light).toBe("oklch(0.9709 0.0123 286.33)");
    expect(theme.colors["surface-3"].light).toBe("oklch(0.9503 0.0191 286.33)");
    expect(theme.colors["surface-2"].lightContrast).toBe(
      theme.colors["surface-2"].light,
    );
    expect(theme.colors["surface-3"].lightContrast).toBe(
      theme.colors["surface-3"].light,
    );
  });
});

/** A color token's light, dark and high-contrast states, without its hairline arms. */
function schemeStates(states: unknown): Record<string, string> {
  return Object.fromEntries(
    Object.entries(states as Record<string, string>).filter(
      ([state]) => !state.startsWith(HAIRLINE_STATE),
    ),
  );
}

function colorSaturation(color: string): number {
  return variantToOkhsl(
    glaze.color({ from: color, mode: "fixed" }).resolve().light,
  ).s;
}

function colorHue(color: string): number {
  return variantToOkhsl(
    glaze.color({ from: color, mode: "fixed" }).resolve().light,
  ).h;
}

function colorLuminance(color: string): number {
  const variant = glaze.color({ from: color, mode: "fixed" }).resolve().light;
  const { h, s, l } = variantToOkhsl(variant);
  return relativeLuminanceFromLinearRgb(
    okhslToLinearSrgb(h, s, l, variant.pastel),
  );
}

function readingLuminance(color: string): number {
  // Measure the exported color without applying Glaze's tone windows again.
  const variant = glaze
    .color(
      { from: color, mode: "static" },
      { lightTone: false, darkTone: false },
    )
    .resolve().light;
  const { h, s, l } = variantToOkhsl(variant);
  return relativeLuminanceFromLinearRgb(
    okhslToLinearSrgb(h, s, l, variant.pastel),
  );
}
