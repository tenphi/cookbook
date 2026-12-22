---
"@tenphi/renderer": patch
"@tenphi/cookbook": patch
---

A mouse press on a header button, such as Appearance or Language, or on a tab no
longer shows the keyboard focus ring when it is the first thing pressed on a
page. The ring still shows for the keyboard, also when a key follows the press,
as when Escape closes the menu. UniAria is updated to 0.19.2.

The focus rings of `Document.FocusRing` and `Tabs.Tab` now follow UniAria's
`data-focus-visible` as well as the browser's `:focus-visible`, so their state
key is `@own(:focus-visible | [data-focus-visible])`. If `theme.styles` changes
their `outline` with `@own(:focus-visible)`, use the new key.
