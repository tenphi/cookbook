import {
  checkColorContrast,
  measureColorContrast,
  type ColorContrastCheck,
} from "./contrast.js";
import {
  glaze,
  variantToOkhsl,
  type ColorMap,
  type ColorDef,
  type GlowColorDef,
  type MixColorDef,
  type ShadowColorDef,
  type GlazeColorValue,
  type GlazeTheme,
  type GlazeTastyOptions,
  type RegularColorDef,
  type RelativeValue,
} from "@tenphi/glaze";
import type {
  BrandConfig,
  BrandDeclaration,
  DocsDiagnostic,
  ThemeConfig,
  ThemePaletteColor,
} from "../types.js";

export interface ResolvedColorTheme {
  colors: {
    surface: Record<string, string>;
    "surface-2": Record<string, string>;
    "surface-3": Record<string, string>;
    text: Record<string, string>;
    heading: Record<string, string>;
    "text-soft": Record<string, string>;
    "accent-text": Record<string, string>;
    "accent-surface": Record<string, string>;
    "accent-surface-text": Record<string, string>;
    focus: Record<string, string>;
    shadow: Record<string, string>;
  };
  /** Glaze-generated Tasty color tokens, including interaction and status roles. */
  colorTokens: Record<string, Record<string, string>>;
  contrast: {
    light: number;
    dark: number;
    lightContrast: number;
    darkContrast: number;
  };
  contrastChecks: ColorContrastCheck[];
  diagnostics: DocsDiagnostic[];
}

const DARK_STATE =
  "theme=dark | (@media(prefers-color-scheme: dark) & :not([data-theme]))";
const HIGH_CONTRAST_STATE =
  "contrast=more | (@media(prefers-contrast: more) & :not([data-contrast]))";

/**
 * Where Cookbook draws borders as a `0.5px` hairline instead of `1px`. The
 * default `$border-width` in `@tenphi/renderer` and the hairline border colors
 * share this state.
 *
 * - At 2dppx and up, `0.5px` is a whole device pixel, so it renders crisp and
 *   `1bw` math matches the drawn border.
 * - Below 2dppx a browser rounds a `0.5px` border up to a whole device pixel
 *   while `calc(1bw)` stays `0.5px`, so offsets built from `bw` would drift.
 *   Borders stay `1px` there.
 * - High contrast keeps `1px`: a thinner line is harder to see.
 */
export const HAIRLINE_STATE = `@media(resolution >= 2dppx) & !(${HIGH_CONTRAST_STATE})`;

/**
 * How much further a border color steps from its base where it is drawn as a
 * hairline. The thinner line reads lighter, so the color takes a quarter more
 * tone to keep the edge as visible. High contrast keeps its `1px` border and
 * its own tone.
 */
const HAIRLINE_TONE_FACTOR = 1.25;
const HAIRLINE_COLORS = ["border", "border-strong"] as const;

/**
 * The site's colors as one Glaze theme, with every color Cookbook defines from
 * `theme.brand` and `theme.palette`. Agent tools such as `glaze:inspect` read
 * it to show each color and contrast floor in every scheme.
 */
export function createColorTheme(theme: ThemeConfig = {}): GlazeTheme {
  return definePalette(theme).colorTheme;
}

export function resolveColorTheme(theme: ThemeConfig = {}): ResolvedColorTheme {
  const { colorTheme, definitions, normalTarget, highTarget } =
    definePalette(theme);
  const resolvedColors = colorTheme.resolve();
  const resolvedSurface = requiredResolvedColor(resolvedColors, "surface");
  const resolvedAccent = requiredResolvedColor(resolvedColors, "accent-text");

  const scores = {
    light: measureColorContrast(resolvedAccent.light, resolvedSurface.light),
    dark: measureColorContrast(resolvedAccent.dark, resolvedSurface.dark),
    lightContrast: measureColorContrast(
      resolvedAccent.lightContrast,
      resolvedSurface.lightContrast,
    ),
    darkContrast: measureColorContrast(
      resolvedAccent.darkContrast,
      resolvedSurface.darkContrast,
    ),
  };
  const { checks: contrastChecks, diagnostics } = checkColorContrast(
    resolvedColors,
    definitions,
    theme.contrastLevel,
    [normalTarget, highTarget],
    theme.glaze?.inferRole,
  );
  const outputOptions = { modes: { highContrast: true } } as const;
  const tastyOptions = {
    ...outputOptions,
    states: { dark: DARK_STATE, highContrast: HIGH_CONTRAST_STATE },
  } as const;
  const resolvedPalette = colorTheme.json(outputOptions);
  const colorTokens = colorTheme.tasty(tastyOptions);
  // A site that sets its own `$border-width` gets that width everywhere, so
  // its borders keep their regular colors.
  if (theme.tokens?.["$border-width"] === undefined)
    foldHairlineColors(colorTheme, definitions, colorTokens, tastyOptions);
  const colors = {
    surface: requiredJsonColor(resolvedPalette, "surface"),
    "surface-2": requiredJsonColor(resolvedPalette, "surface-2"),
    "surface-3": requiredJsonColor(resolvedPalette, "surface-3"),
    text: requiredJsonColor(resolvedPalette, "text"),
    heading: requiredJsonColor(resolvedPalette, "heading"),
    "text-soft": requiredJsonColor(resolvedPalette, "text-soft"),
    "accent-text": requiredJsonColor(resolvedPalette, "accent-text"),
    "accent-surface": requiredJsonColor(resolvedPalette, "accent-surface"),
    "accent-surface-text": requiredJsonColor(
      resolvedPalette,
      "accent-surface-text",
    ),
    focus: requiredJsonColor(resolvedPalette, "focus"),
    shadow: requiredJsonColor(resolvedPalette, "shadow"),
  };
  return {
    colors,
    colorTokens,
    contrast: scores,
    contrastChecks,
    diagnostics,
  };
}

function definePalette(theme: ThemeConfig): {
  colorTheme: GlazeTheme;
  definitions: ColorMap;
  normalTarget: number;
  highTarget: number;
} {
  const brand = normalizeBrand(theme.brand);
  const authoredTarget = brand.contrast?.apca ?? 45;
  const normalTarget = Array.isArray(authoredTarget)
    ? authoredTarget[0]
    : authoredTarget;
  const highTarget = Array.isArray(authoredTarget)
    ? authoredTarget[1]
    : normalTarget + 15;
  const glazeOptions = {
    autoFlip: true,
    ...theme.glaze,
    ...(theme.contrastLevel !== undefined
      ? { contrastLevel: theme.contrastLevel }
      : {}),
  } as const;
  const surfaceInput = theme.palette?.surface;
  const declaredSurface =
    isColorDeclaration(surfaceInput) && usesRelativeColor(surfaceInput);
  const surfaceFrom = isColorDeclaration(surfaceInput)
    ? (surfaceInput.from ?? brand.from)
    : isSpecialDefinition(surfaceInput)
      ? "#ffffff"
      : (surfaceInput ?? "#ffffff");
  const surfaceSeed = glaze.color({
    from: surfaceFrom,
    mode: "auto",
    // Near-white brand surfaces can carry a numerically large OKHSL
    // saturation that becomes vivid as the ramp moves away from white. Reduce
    // saturation along the light ramp and keep dark chrome nearly neutral.
    darkSaturation: 0.35,
  });
  const resolvedSurfaceSeed = surfaceSeed.resolve();
  const resolvedThemeSeed = glaze
    .color({ from: brand.from, mode: "auto" }, glazeOptions)
    .resolve();
  const lightThemeSeed = variantToOkhsl(resolvedThemeSeed.light);
  const darkThemeSeed = variantToOkhsl(resolvedThemeSeed.dark);
  const darkThemeSaturation = darkThemeSeed.s * 100;
  const colorTheme = glaze(
    {
      hue: lightThemeSeed.h,
      saturation: lightThemeSeed.s * 100,
      darkHue: darkThemeSeed.h,
      darkSaturation: darkThemeSaturation,
    },
    glazeOptions,
  );
  const surfaceSaturation = declaredSurface
    ? (surfaceInput.saturation ?? 0.05)
    : 1;
  const darkSurfaceSaturation = declaredSurface
    ? (surfaceInput.darkSaturation ?? surfaceSaturation * 0.7)
    : 0.35;
  const darkSurfaceRampSaturation = (factor: number): number =>
    declaredSurface
      ? darkSurfaceSaturation * factor
      : saturationFactor(
          (resolvedSurfaceSeed.dark.s * factor) / 0.35,
          darkThemeSaturation / 100,
        );
  const surfaceRampHue = declaredSurface
    ? {
        hue: surfaceInput.hue ?? lightThemeSeed.h,
        darkHue: surfaceInput.darkHue ?? surfaceInput.hue ?? darkThemeSeed.h,
      }
    : {
        hue: variantToOkhsl(resolvedSurfaceSeed.light).h,
        darkHue: variantToOkhsl(resolvedSurfaceSeed.dark).h,
      };
  const surfaceDefinition = paletteDefinition(
    surfaceInput,
    declaredSurface
      ? {
          tone: 98,
          saturation: surfaceSaturation,
          darkSaturation: darkSurfaceSaturation,
          mode: "auto",
        }
      : {
          from: surfaceFrom,
          mode: "auto",
          darkSaturation: saturationFactor(
            resolvedSurfaceSeed.dark.s,
            darkThemeSaturation / 100,
          ),
        },
  );
  const definitions: ColorMap = {
    surface: surfaceDefinition,
    header: paletteDefinition(
      theme.palette?.header,
      declaredSurface
        ? { ...surfaceDefinition, opacity: 0.7 }
        : {
            from: surfaceFrom,
            mode: "auto",
            darkSaturation: saturationFactor(
              resolvedSurfaceSeed.dark.s,
              darkThemeSaturation / 100,
            ),
            opacity: 0.7,
          },
    ),
    "surface-2": {
      base: "surface",
      ...surfaceRampHue,
      tone: "-2",
      mode: "auto",
      ...(declaredSurface
        ? { saturation: surfaceSaturation * 0.75 }
        : {
            from: {
              h: variantToOkhsl(resolvedSurfaceSeed.light).h,
              s: resolvedSurfaceSeed.light.s * 0.75,
              t: 1,
            },
          }),
      darkSaturation: darkSurfaceRampSaturation(declaredSurface ? 0.75 : 0.275),
    },
    "surface-3": {
      base: "surface-2",
      ...surfaceRampHue,
      tone: "-2",
      mode: "auto",
      ...(declaredSurface
        ? { saturation: surfaceSaturation * 0.65 }
        : {
            from: {
              h: variantToOkhsl(resolvedSurfaceSeed.light).h,
              s: resolvedSurfaceSeed.light.s * 0.65,
              t: 1,
            },
          }),
      darkSaturation: darkSurfaceRampSaturation(declaredSurface ? 0.65 : 0.25),
    },
    text: paletteDefinition(theme.palette?.text, {
      tone: 0,
      saturation: 0,
      base: "surface",
      role: "text",
      contrast: { apca: [75, 90] },
      mode: "auto",
    }),
    heading: paletteDefinition(theme.palette?.heading ?? theme.palette?.text, {
      tone: [4, 0],
      saturation: 0,
      base: "surface",
      role: "text",
      contrast: { apca: [75, 90] },
      mode: "auto",
    }),
    "text-soft": paletteDefinition(theme.palette?.["text-soft"], {
      from: "#626875",
      base: "surface",
      role: "text",
      contrast: { apca: [60, 85] },
      mode: "auto",
    }),
    "text-muted": mix("surface", "text", 66),
    "sidebar-text": paletteDefinition(
      theme.palette?.["sidebar-text"],
      mix("surface", "text-soft", [90, 100]),
    ),
    "surface-2-hover": mix("surface-2", "text", [3, 6]),
    "surface-2-pressed": mix("surface-2", "text", [9, 14]),
    "surface-3-hover": mix("surface-3", "text", [3, 6]),
    "surface-3-pressed": mix("surface-3", "text", [9, 14]),
    "accent-text": {
      from: brand.from,
      base: "surface-3",
      role: "text",
      contrast: {
        apca: [Math.max(75, normalTarget), Math.max(90, highTarget)],
      },
      mode: "auto",
    },
    focus: {
      from: brand.from,
      base: "surface-3",
      role: "border",
      contrast: { wcag: [3, 4.5] },
      mode: "auto",
    },
    "accent-surface": {
      from: brand.from,
      base: "accent-surface-text",
      role: "surface",
      contrast: { apca: [80, 95] },
      mode: "fixed",
    },
    "accent-surface-text": {
      from: "#ffffff",
      mode: "fixed",
    },
    "logo-surface": {
      from: brand.from,
      base: "logo-mark",
      role: "surface",
      contrast: { wcag: [3, 4.5] },
      mode: "fixed",
    },
    "logo-mark": { tone: 100, saturation: 0, mode: "fixed" },
    "accent-surface-subtle": mix("surface", "accent-surface", [12, 18]),
    "accent-surface-2-subtle": mix("surface-2", "accent-surface", [12, 18]),
    // An exact 8-tone step below the page in light and dark. High contrast
    // drops the decorative shadow: its borders carry the edges, and a dark
    // high-contrast page is black, where no shadow can show.
    shadow: { type: "shadow", bg: "surface", intensity: [8, 0] },
    // A primary button's shadow, cast by its accent fill. The fill is darker
    // than the light page and lighter than the dark one, so `fg` deepens the
    // shadow in light and fades it in dark, where `shadow` would read too
    // heavy under a solid fill. Fitted to UI Kit's primary button shadow:
    // about α 0.16 in light and 0.23 in dark. High contrast drops it with
    // `shadow`.
    "accent-shadow": {
      type: "shadow",
      bg: "surface",
      fg: "accent-surface",
      intensity: [5, 0],
      tuning: { reach: 0.86, objectInfluence: 1.18 },
    },
    ...statusColors("info", theme.palette?.info, "#2563eb"),
    ...statusColors("success", theme.palette?.success, "#16a34a"),
    ...statusColors("warning", theme.palette?.warning, "#d97706"),
    ...statusColors("danger", theme.palette?.danger, "#dc2626"),
    ...statusColors("orange", undefined, "#d97706"),
    ...statusColors("green", undefined, "#16a34a"),
    ...statusColors("blue", undefined, "#2563eb"),
    ...statusColors("purple", undefined, "#9333ea"),
    ...statusColors("red", undefined, "#dc2626"),
  };

  definitions.overlay = paletteDefinition(theme.palette?.overlay, {
    from: "#000000",
    mode: "static",
    opacity: 0.5,
  });
  // Borders carry only a hint of the brand hue. With a vivid brand this keeps
  // them near the saturation of `text-soft`, so they do not read as tinted
  // lines against the neutral surfaces. These tones suit a `1px` line; where
  // the default `$border-width` is a hairline, `foldHairlineColors` steps them
  // a quarter further.
  definitions.border = {
    base: "surface",
    tone: ["-9", "-22"],
    saturation: 0.12,
    mode: "auto",
  };
  definitions["border-strong"] = {
    base: "surface",
    tone: ["-20", "-38"],
    saturation: 0.12,
    mode: "auto",
  };
  // Keep light code on white while carrying the brand hue into dark code surfaces.
  definitions["syntax-bg"] = {
    tone: 100,
    saturation: 0.08,
    darkSaturation: 0.035,
    mode: "auto",
  };
  definitions["syntax-text"] = {
    base: "syntax-bg",
    tone: 0,
    saturation: 0,
    contrast: { wcag: ["AA", "AAA"] },
  };
  for (const [name, hue, saturation, contrast] of [
    ["comment", 210, 0.009, 4.5],
    ["punctuation", 210, 0.009, 6],
    ["keyword", 210, 0.9, 4.5],
    ["string", 40, 0.9, 4.5],
    ["token", 125, 0.9, 4.5],
    ["property", 155, 0.9, 4.5],
    ["number", 70, 0.9, 4.5],
    ["function", 210, 0.9, 4.5],
    ["value", 210, 0.9, 4.5],
    ["operator", 340, 0.9, 4.5],
  ] as const)
    definitions[`syntax-${name}`] = {
      from: { h: hue, s: saturation, t: 1 },
      base: "syntax-bg",
      contrast: { wcag: [contrast, 7] },
    };
  const handled = new Set([
    "surface",
    "header",
    "overlay",
    "text",
    "heading",
    "text-soft",
    "info",
    "success",
    "warning",
    "danger",
  ]);
  for (const [name, input] of Object.entries(theme.palette ?? {})) {
    if (input === undefined) continue;
    if (
      !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(name) ||
      ["current", "constructor", "prototype"].includes(name)
    )
      throw new Error(
        `theme.palette.${name}: use a lowercase color name with hyphens; current, constructor, and prototype are reserved.`,
      );
    if (handled.has(name)) continue;
    const defaults = definitions[name];
    definitions[name] = paletteDefinition(input, defaults ?? { mode: "auto" });
  }
  colorTheme.colors(definitions);
  return { colorTheme, definitions, normalTarget, highTarget };
}

/**
 * Adds each border color's hairline variant under {@link HAIRLINE_STATE}, in
 * light and dark. A child theme redefines the border colors with the stronger
 * step, so the site's palette keeps no extra color names. A border declared
 * without a relative tone, such as a literal color, keeps one color.
 */
function foldHairlineColors(
  colorTheme: GlazeTheme,
  definitions: ColorMap,
  colorTokens: Record<string, Record<string, string>>,
  options: GlazeTastyOptions,
): void {
  const hairlines: ColorMap = {};
  for (const name of HAIRLINE_COLORS) {
    const hairline = hairlineColor(definitions[name]);
    if (hairline) hairlines[name] = hairline;
  }
  if (!Object.keys(hairlines).length) return;
  const hairlineTokens = colorTheme
    .extend({ colors: hairlines })
    .tasty(options);
  for (const name of Object.keys(hairlines)) {
    const token = colorTokens[`#${name}`];
    const { "": light, [DARK_STATE]: dark } = hairlineTokens[`#${name}`] ?? {};
    if (!token || !light || !dark) continue;
    colorTokens[`#${name}`] = {
      ...token,
      [HAIRLINE_STATE]: light,
      [`${HAIRLINE_STATE} & ${DARK_STATE}`]: dark,
    };
  }
}

/** The color with its normal-contrast tone step scaled by {@link HAIRLINE_TONE_FACTOR}. */
function hairlineColor(color: ColorDef | undefined): ColorDef | undefined {
  if (!color || "type" in color) return undefined;
  const [normal, highContrast] = Array.isArray(color.tone)
    ? color.tone
    : [color.tone, color.tone];
  if (typeof normal !== "string" || !/^[+-]\d/.test(normal)) return undefined;
  const scaled = Number(normal) * HAIRLINE_TONE_FACTOR;
  const tone: RelativeValue = scaled < 0 ? `-${-scaled}` : `+${scaled}`;
  return { ...color, tone: [tone, highContrast ?? tone] };
}

function mix(
  base: string,
  target: string,
  value: number | [number, number],
  space: "okhsl" | "srgb" = "okhsl",
): ColorMap[string] {
  return { type: "mix", base, target, value, space };
}

function statusColors(
  name: string,
  input: ThemePaletteColor | undefined,
  fallback: GlazeColorValue,
): ColorMap {
  const declaration = paletteDefinition(input, { from: fallback });
  return {
    [name]: isSpecialDefinition(declaration)
      ? declaration
      : {
          base: "surface",
          role: "border",
          contrast: { apca: [30, 45] },
          mode: "auto",
          ...declaration,
        },
    [`${name}-text`]: {
      // A mix/shadow/glow owns its dependency fields. Reusing it as text would
      // replace its base or silently ignore the text contrast floor. Give
      // derived text a neutral absolute tone; consumers can override it.
      ...(isSpecialDefinition(declaration)
        ? { tone: 0, saturation: 0 }
        : declaration),
      base: `${name}-surface`,
      role: "text",
      contrast: { apca: [75, 90] },
      mode: "auto",
    },
    [`${name}-surface`]:
      "type" in declaration &&
      (declaration.type === "shadow" || declaration.type === "glow")
        ? { base: "surface", tone: "-2", saturation: 0, mode: "auto" }
        : mix("surface", name, [12, 18], "srgb"),
  };
}

function isSpecialDefinition(
  value: ThemePaletteColor | undefined,
): value is MixColorDef | ShadowColorDef | GlowColorDef {
  return typeof value === "object" && value !== null && "type" in value;
}

function isColorDeclaration(
  value: ThemePaletteColor | undefined,
): value is RegularColorDef {
  return (
    typeof value === "object" &&
    value !== null &&
    !("h" in value || "r" in value || "c" in value || "type" in value)
  );
}

function paletteDefinition(
  value: ThemePaletteColor | undefined,
  baseDefaults: ColorDef,
): ColorDef {
  if (value === undefined) return baseDefaults;
  if (isSpecialDefinition(value)) return { ...value };
  const defaults =
    "type" in baseDefaults ? { mode: "auto" as const } : baseDefaults;
  if (!isColorDeclaration(value) || value.from !== undefined) {
    // An explicit seed owns its tone and chroma; absolute defaults must not
    // override the user's literal color. Keep adaptation and contrast floors.
    const { tone: _tone, saturation: _saturation, ...seedDefaults } = defaults;
    return {
      ...seedDefaults,
      ...(isColorDeclaration(value) ? value : { from: value }),
    };
  }
  if (!usesRelativeColor(value)) return { ...defaults, ...value };
  const { from: _ignored, ...relativeDefaults } = defaults;
  return { ...relativeDefaults, ...value };
}

function usesRelativeColor(value: RegularColorDef): boolean {
  return (
    value.from === undefined &&
    (value.tone !== undefined ||
      value.hue !== undefined ||
      value.darkHue !== undefined ||
      value.saturation !== undefined ||
      value.darkSaturation !== undefined ||
      value.base !== undefined)
  );
}

function saturationFactor(colorSaturation: number, themeSaturation: number) {
  return themeSaturation > 0
    ? Math.min(1, colorSaturation / themeSaturation)
    : 0;
}

function requiredResolvedColor(
  colors: ReturnType<ReturnType<typeof glaze>["resolve"]>,
  name: string,
) {
  const color = colors.get(name);
  if (!color) throw new Error(`The Glaze ${name} color failed to resolve.`);
  return color;
}

function requiredJsonColor(
  colors: Record<string, Record<string, string>>,
  name: string,
): Record<string, string> {
  const color = colors[name];
  if (!color) throw new Error(`The Glaze ${name} token failed to export.`);
  return color;
}

function normalizeBrand(
  brand: BrandConfig | undefined,
): Exclude<BrandConfig, GlazeColorValue> & { from: GlazeColorValue } {
  if (typeof brand === "object" && brand !== null && "from" in brand)
    return brand;
  if (isBrandDeclaration(brand)) {
    const seed = glaze
      .color({
        hue: brand.hue,
        saturation: brand.saturation,
        tone: brand.tone,
        mode: "fixed",
      })
      .resolve().light;
    return {
      from: { h: seed.h, s: seed.s, t: seed.t },
      ...(brand.contrast && { contrast: brand.contrast }),
      ...(brand.unsafeContrast && { unsafeContrast: true }),
    };
  }
  return { from: brand ?? "okhsl(266 68% 48%)" };
}

function isBrandDeclaration(
  brand: BrandConfig | undefined,
): brand is BrandDeclaration {
  return (
    typeof brand === "object" &&
    brand !== null &&
    "hue" in brand &&
    "saturation" in brand &&
    "tone" in brand
  );
}
