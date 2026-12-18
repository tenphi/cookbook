---
"@tenphi/renderer": patch
"@tenphi/cookbook": patch
---

Markdown tables with several header columns no longer show a notch in the top border between header cells. `MarkdownTable.HeaderCell` rounds only the header row's outer corners, with `borderStartStartRadius` on the first cell and `borderStartEndRadius` on the last, in either writing direction. Override those two properties instead of `radius`.
