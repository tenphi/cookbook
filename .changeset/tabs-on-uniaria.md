---
"@tenphi/docs": minor
"@tenphi/renderer": minor
"@tenphi/cookbook": minor
---

`Tabs` and `CodeGroup` run on UniAria's tabs, like an Example's sources, with the same keyboard support, now also after client-side navigation without a script of Cookbook's own. A code group looks like an Example's sources: one card with the tabs, the code on its own surface, and one copy button beside the tabs for the open snippet, as tall as the tabs. Without JavaScript, every panel and snippet still shows under its label. Their parts follow UniAria's anatomy, so a `theme.styles` override needs a change: `Tabs.Button` is `Tabs.Tab`, with `@own([data-selected])` and `@own(:focus-visible)` states instead of `SelectedButton` and `FocusedButton`; the panels, formerly `Tabs.Tab`, are `Tabs.Panel`; `Tab.HiddenHeading` is gone; and `CodeGroup` takes `CodeTabs`' parts, where `CodeGroup.Pre` still styles each snippet's `pre` and `CodeGroup.MarkdownCodeBlock` and `CodeGroup.Code` are gone. See the upgrade notes for 0.35. UniAria is updated to 0.18.1.
