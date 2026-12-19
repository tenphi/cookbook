import {
  resolveColorTheme,
  type ThemeConfig,
  type TypographyPreset,
} from "@tenphi/docs";
import {
  resolveThemeTokens,
  resolveTypographyPresets,
  type ResolvedThemeTokens,
} from "./defaults.js";
import { fontFamilies } from "./fonts.js";

export interface ResolvedDocsTheme extends ReturnType<
  typeof resolveColorTheme
> {
  tokens: ResolvedThemeTokens;
  presets: Record<string, TypographyPreset>;
}

export function resolveDocsTheme(theme: ThemeConfig = {}): ResolvedDocsTheme {
  return {
    ...resolveColorTheme(theme),
    tokens: resolveThemeTokens(theme.tokens),
    presets: resolveTypographyPresets(theme.presets, fontFamilies(theme.fonts)),
  };
}
