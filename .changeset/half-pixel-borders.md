---
"@tenphi/docs": minor
"@tenphi/renderer": minor
"@tenphi/cookbook": minor
---

Borders and dividers are half a pixel wide by default: `$border-width` is now `0.5px`, in every appearance mode, and a screen with standard pixel density draws it as one device pixel. The `border` and `border-strong` colors step about 25% further from the surface, so a thinner line keeps its visual contrast. A single-line code block stays centered on its copy button at any pixel density. Outline and primary buttons get a soft resting shadow from two new theme tokens, `$button-shadow` and `$button-primary-shadow`. The outline shadow uses the `shadow` color. The primary one uses a new `accent-shadow` palette role, cast by the accent fill, so it is deeper than `shadow` in light and lighter in dark. Both stay transparent in high contrast. To keep the previous look, set `theme.tokens["$border-width"]` to `"1px"` and the two shadow tokens to `"none"`, and restore the earlier border tones in `theme.palette`: `border: { base: "surface", tone: ["-9", "-22"], saturation: 0.12 }` and `"border-strong": { base: "surface", tone: ["-20", "-38"], saturation: 0.12 }`.
