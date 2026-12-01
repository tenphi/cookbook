import type {
  ThemeTokens,
  ThemeTokenValue,
  TypographyPreset,
  TypographyPresets,
} from "@tenphi/docs";

/**
 * Where borders are a `0.5px` hairline: screens of 2dppx and up, outside high
 * contrast. The palette in `@tenphi/docs` steps the border colors further under
 * the same state, and `index.test.ts` checks that the two match. It is written
 * out here so the styling entry does not load the docs package.
 */
const HAIRLINE_STATE =
  "@media(resolution >= 2dppx) & !(contrast=more | (@media(prefers-contrast: more) & :not([data-contrast])))";

/**
 * A site's tokens over Cookbook's defaults. A default can be a Tasty state
 * map; a site's own value is always a single value.
 */
export interface ResolvedThemeTokens {
  [name: `$${string}`]:
    ThemeTokenValue | Record<string, ThemeTokenValue> | undefined;
}

export const DEFAULT_THEME_TOKENS = {
  $gap: "0.5rem",
  $radius: "8px",
  "$header-control-radius": "999px",
  "$card-radius": "16px",
  // A `0.5px` hairline on screens of 2dppx and up, `1px` on lower-density
  // screens and in high contrast.
  "$border-width": { "": "1px", [HAIRLINE_STATE]: "0.5px" },
  "$button-shadow": "0 1px 2px -0.5px #shadow",
  "$button-primary-shadow":
    "0 1px 2px -0.5px #accent-shadow, 0 2px 4px -1px #accent-shadow",
  "$outline-width": "2px",
  "$outline-offset": "2px",
  "$layout-width": "87.5rem",
  "$content-width": "58rem",
  "$sidebar-width": "17.5rem",
  "$control-height": "2.5rem",
} satisfies ResolvedThemeTokens;

const BODY_FONT =
  "'Onest Variable', Onest, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const MONO_FONT =
  "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

export const DEFAULT_TYPOGRAPHY_PRESETS: Record<string, TypographyPreset> = {
  body: {
    fontFamily: BODY_FONT,
    fontSize: "1rem",
    lineHeight: 1.65,
    letterSpacing: "0",
    fontWeight: 400,
    boldFontWeight: 640,
  },
  heading: {
    fontFamily: BODY_FONT,
    fontSize: "1rem",
    lineHeight: 1.15,
    letterSpacing: "-0.006em",
    fontWeight: 610,
    boldFontWeight: 720,
  },
  h1: heading("clamp(2.5rem, 5vw, 3.25rem)", 1.05, "-0.015em"),
  h2: heading("clamp(1.75rem, 3vw, 2.125rem)", 1.1, "-0.01em"),
  h3: heading("1.5rem", 1.15, "-0.006em"),
  h4: heading("1.25rem", 1.2, "-0.003em"),
  h5: heading("1.125rem", 1.25, "0"),
  h6: heading("1rem", 1.3, "0"),
  navigation: {
    fontFamily: "var(--body-font-family)",
    fontSize: "0.9375rem",
    lineHeight: 1.4,
    letterSpacing: "0",
    fontWeight: 450,
    boldFontWeight: 580,
  },
  small: {
    fontFamily: "var(--body-font-family)",
    fontSize: "0.875rem",
    lineHeight: 1.45,
    letterSpacing: "-0.002em",
    fontWeight: 420,
    boldFontWeight: 600,
  },
  code: {
    fontFamily: MONO_FONT,
    fontSize: "0.875rem",
    lineHeight: 1.65,
    letterSpacing: "0",
    fontWeight: 400,
    boldFontWeight: 650,
  },
  "hero-title": derivedPreset("h1", {
    fontSize: "clamp(2.75rem, 7vw, 4.75rem)",
  }),
  "hero-tagline": derivedPreset("body", {
    fontSize: "clamp(1.05rem, 2.5vw, 1.35rem)",
    lineHeight: 1.55,
  }),
  prose: derivedPreset("body", { fontSize: "1.025rem" }),
  "inline-code": derivedPreset("code", { fontSize: "0.875em" }),
  "control-label": derivedPreset("small", {
    fontSize: "0.75rem",
    lineHeight: 1.4,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
  }),
};

/** Keep specialized typography linked to user-configured base presets. */
function derivedPreset(
  base: string,
  overrides: TypographyPreset,
): TypographyPreset {
  return {
    fontFamily: `var(--${base}-font-family)`,
    fontSize: `var(--${base}-font-size)`,
    lineHeight: `var(--${base}-line-height)`,
    letterSpacing: `var(--${base}-letter-spacing)`,
    fontWeight: `var(--${base}-font-weight)`,
    boldFontWeight: `var(--${base}-bold-font-weight)`,
    fontStyle: `var(--${base}-font-style, var(--default-font-style))`,
    textTransform: `var(--${base}-text-transform, var(--default-text-transform))`,
    ...overrides,
  };
}

export function resolveThemeTokens(
  tokens: ThemeTokens = {},
): ResolvedThemeTokens {
  return { ...DEFAULT_THEME_TOKENS, ...tokens };
}

export function resolveTypographyPresets(
  presets: TypographyPresets = {},
  fontFamilies: Partial<Record<"body" | "heading" | "code", string>> = {},
): Record<string, TypographyPreset> {
  const body = DEFAULT_TYPOGRAPHY_PRESETS.body;
  if (!body) throw new Error("The body typography preset is required.");
  const names = new Set([
    ...Object.keys(DEFAULT_TYPOGRAPHY_PRESETS),
    ...Object.keys(presets),
  ]);
  return Object.fromEntries(
    [...names].map((name) => [
      name,
      {
        ...(DEFAULT_TYPOGRAPHY_PRESETS[name] ?? body),
        ...(name in fontFamilies
          ? { fontFamily: fontFamilies[name as keyof typeof fontFamilies] }
          : {}),
        ...(presets[name] ?? {}),
      },
    ]),
  );
}

function heading(
  fontSize: string,
  lineHeight: number,
  letterSpacing: string,
): TypographyPreset {
  return {
    fontFamily: "var(--heading-font-family)",
    fontSize,
    lineHeight,
    letterSpacing,
    fontWeight: "var(--heading-font-weight)",
    boldFontWeight: "var(--heading-bold-font-weight)",
  };
}
