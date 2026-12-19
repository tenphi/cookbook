---
"@tenphi/renderer": patch
"@tenphi/cookbook": patch
---

Controls no longer look pressed after a touch scrolls the page on iPad and
iPhone. A touch that starts a scroll sets `:active` without `:hover`, and iOS
Safari can leave it set, so code copy buttons, Download Markdown and the
Previous and Next links kept their lighter pressed fill. Pressed styles now use
a new shared `@pressed` state, `:active` with `:hover` or `:focus-visible`, in
page actions, page navigation, code tab and Example copy buttons, Search, the
search and mobile menu buttons, linked Cards, and the Appearance and Language
menus. Use `@pressed` (`@own(@pressed)` in a sub-element) for pressed styles in
your own components.

Page actions, page navigation, the Preview code toggle, the Search close button
and the Appearance and Language menus also show their pressed fill again under
the mouse: their hover fill used to win while pressed.
