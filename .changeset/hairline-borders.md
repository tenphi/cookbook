---
"@tenphi/docs": minor
"@tenphi/renderer": minor
"@tenphi/cookbook": minor
---

Borders are a `0.5px` hairline on screens of 2dppx and up, such as Retina displays. The default `$border-width` (the `bw` unit) is `0.5px` there and stays `1px` on lower-density screens, where a browser would round a `0.5px` border up to a whole device pixel while sizes built from `bw` stay `0.5px`, and in high contrast, where a thinner line is harder to see. Where the hairline is drawn, `#border` and `#border-strong` step a quarter further from the surface so the thinner line stays as visible. A site that sets `$border-width` gets that width on every screen with the regular border colors; remove the token to get the hairline. `"$border-width"` in `DEFAULT_THEME_TOKENS` is now a Tasty state map, which `theme.tokens` does not accept, so a theme editor resets it by removing the token. For the same reason, a value in `ResolvedDocsTheme.tokens` is typed as a single value or a state map.
