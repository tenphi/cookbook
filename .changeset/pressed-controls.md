---
"@tenphi/renderer": patch
"@tenphi/cookbook": patch
---

Page actions and page navigation links show their pressed fill again: it now
takes over from the hover fill while the control is pressed. The pressed fill
appears only under the pointer or from the keyboard, so a touch that scrolls
the page no longer leaves Download Markdown or the Previous and Next links
looking pressed on iOS Safari, while Copy as Markdown stays at rest.
