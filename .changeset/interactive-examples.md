---
"@tenphi/docs": minor
"@tenphi/renderer": minor
"@tenphi/cookbook": minor
---

Add `Example` to `@tenphi/cookbook/components`: a live preview, the outcome a reader should notice and the code behind it in one figure. It takes every `Preview` prop and runs the preview in the same sandboxed iframe. Its Markdown children become the outcome, and each code fence, fences filled from files included, becomes a source tab named by its `title` or language, with one copy button beside the tabs for the open tab. `layout="side-by-side"` puts the sources beside the preview on wide pages. `resize` adds 390 px, 768 px and full-width buttons and a drag handle that resize that preview only, `reset` adds a button that reloads it, and `playground` adds an "Open in Playground" link used as written. With `appearance`, the preview's root gets `data-theme` and `data-contrast` and follows the reader's color scheme and contrast. Without JavaScript the controls stay hidden and every source stays readable under its own heading, and the page's Markdown keeps the outcome and the fences in the order written. Style it with `theme.styles.Example` and the source tabs with `theme.styles.CodeTabs`; translate the new `exampleSources`, `previewWidth`, `fullWidth`, `resetPreview` and `openInPlayground` messages.
