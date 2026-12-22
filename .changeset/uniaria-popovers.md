---
"@tenphi/renderer": minor
"@tenphi/cookbook": minor
---

The header popovers (Version, Language, Appearance, and More) and the mobile
drawer now run on UniAria's popover, loaded when a reader first points at,
focuses, or presses one of their buttons. Pages load about 4 KB less JavaScript
up front. The popovers and the drawer also open and close without JavaScript, or
when the script fails to load.

Search opened with its shortcut over the drawer or a popover now returns focus
to the button that opened it.

If you style, script, or replace these components, see
[0.35.x to 0.36](https://cookbook.tenphi.me/migration/#035x-to-036) for the
changed open state, markup, and attributes, and the removed
`client/popover-motion.js`.
