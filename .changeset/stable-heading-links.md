---
"@tenphi/docs": minor
"@tenphi/renderer": minor
"@tenphi/cookbook": minor
---

Headings can keep their links when their text changes or their section moves. End a heading with `{#change-one-state}` to give it a permanent ID, in Markdown and MDX alike, and add old IDs after it, as in `## Change one state {#change-one-state #extending-vs-replacing-state-maps}`: both URLs reach the section, also without JavaScript, and the address bar, table of contents, permalink and Markdown copy use the first. A `redirects` key with a fragment moves one section of a page that stays to another page, as in `"/dsl#extending-vs-replacing-state-maps": "/states#change-one-state"`: the old page keeps a note at the old fragment, which links on without JavaScript and is followed at once, without a Back loop, with it. The build rewrites links to old IDs and moved sections, and reports invalid or shared IDs, ambiguous or broken moves and cycles. `cookbook check-build` checks that every old ID and moved section still has its anchor. Style the note with `theme.styles.MovedSection`, and translate its title with the `sectionMoved` message. A heading that already ended with a `{#…}` block now takes it as its ID instead of showing it.
