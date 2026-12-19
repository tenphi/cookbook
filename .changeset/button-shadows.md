---
"@tenphi/docs": minor
"@tenphi/renderer": minor
"@tenphi/cookbook": minor
---

A single-line code block stays centered on its copy button at any pixel density. Outline and primary buttons get a soft resting shadow from two new theme tokens, `$button-shadow` and `$button-primary-shadow`. The outline shadow uses the `shadow` color. The primary one uses a new `accent-shadow` palette role, cast by the accent fill, so it is deeper than `shadow` in light and lighter in dark. Both stay transparent in high contrast. To keep buttons flat, set the two shadow tokens to `"none"`.
