---
"@tenphi/renderer": patch
"@tenphi/cookbook": patch
---

The content area's layout styles no longer reach into page content. `MainContent.Panel`, `Container` and `ContentSpacing` now style only the layout's own panels, so a component whose parts are named `Panel` or `Container` (`data-element="Panel"`) keeps its own padding, width and spacing.
