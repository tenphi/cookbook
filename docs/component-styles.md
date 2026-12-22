---
title: Component styles
description: Customize built-in UI surfaces through partial Tasty style objects and named sub-elements.
---

Change Cookbook's built-in interface through `theme.styles`. Each surface has a
public name, such as `Sidebar` or `SearchResults`, and named parts, such as
`Sidebar.LinkLabel`. This page explains how overrides merge, lists every name
and part, and describes the shared states you can use in style maps. For color
roles and design tokens, start with the
[theme overview](./theme-and-components.md). For your own components, see
[Custom components](./custom-components.md).

## Style customization

Supply a partial Tasty style object under `theme.styles.<ComponentName>`.
Cookbook merges it into that component's complete base style object before
Tasty extracts CSS, so the generated stylesheet contains the resolved style.
This is not a selector-based CSS override: you change an element without
copying its full defaults, adding a second stylesheet, or using `!important`.
No merge helper or base style object is required in user configuration.

For example, this changes a typography role and one named element without
copying a component's full style tree:

```ts
theme: {
  presets: { h2: { fontSize: "1.75rem" } },
  styles: {
    Sidebar: {
      LinkLabel: {
        preset: "body",
        whiteSpace: { "": "nowrap", "!@md": "normal" }
      }
    }
  }
}
```

The `!@md` value sits with the default value in one Tasty state map. Shared
tokens and presets keep the component aligned with the rest of the site, while
Glaze resolves semantic colors across the configured schemes and contrast
modes.

Root properties customize each surface's container. Overriding
`Sidebar.LinkLabel.whiteSpace` keeps the other base `LinkLabel` properties
because the configured object is merged. See
[state maps](#state-maps) for how conditional values merge.

Built-in names belong in `theme.styles`, which rejects unknown names and
misspelled sub-elements. Register your own components in `theme.customStyles`;
the name must match the string passed to `defineComponent()`,
`extendComponent()`, or `resolveComponentStyles()`. A production build warns
when a configured custom name has no matching component style resolver.
`components.overrides` remains the structural escape hatch for replacing an
Astro component; prefer `theme.styles` when the markup and behavior stay the
same. Fonts and document defaults belong to the page shell, so replacing
`Header` keeps the rest of the site's styling.

After editing `docs.config.ts`, run the site's `validate` script
(`npm run validate` or your package manager's equivalent). It type-checks the
theme, then runs Cookbook's preflight, build, and output checks. A misspelled
preset or built-in sub-element property fails type checking. Style lint checks
your component modules only; it does not check the `theme.styles` or
`theme.customStyles` values in `docs.config.ts`.

### Find the right name

Start with the area you want to change, then use the
[complete component anatomy](#complete-component-anatomy) to find its exact
parts:

| Page area                     | Style names to inspect                                                                                                  |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Header, title, and navigation | `HeaderFrame`, `Header`, `SiteLogo`, `HeaderLinks`, `TopNavigation`, `LanguageSelect`, `VersionSwitcher`, `SocialIcons` |
| Sidebar and mobile menu       | `Sidebar`, `MobileMenuToggle`, `MobileNavigationTabs`, `MobileMenuFooter`                                               |
| Article text and headings     | `Markdown`, `MarkdownHeading`, `MarkdownTable`, `Heading`, `MainContent`, `Banner`                                      |
| Code and diagrams             | `MarkdownCodeBlock`, `MarkdownInlineCode`, `SyntaxHighlight`, `CodeGroup`, `CodeTabs`, `Mermaid`                        |
| Search                        | `SearchButton`, `Search`, `SearchResults`                                                                               |
| Table of contents             | `TableOfContents`, `MobileTableOfContents`, `TableOfContentsLayout`                                                     |
| Cards, notes, and tabs        | `Card`, `CardGrid`, `Callout`, `MovedSection`, `MarkdownAlert`, `Tabs`, `Tab`, `Steps`, `Preview`, `Example`            |
| Home page hero                | `Hero`                                                                                                                  |
| Page layout                   | `PageFrame`, `Layout`, `MainPane`                                                                                       |
| Footer and page controls      | `Footer`, `Pagination`, `PageActions`, `ThemeSelect`                                                                    |

A configured image logo owns its dimensions under `SiteLogo`. `SocialIcons`
styles the shared icon-button links in the header and mobile menu, and
`ThemeSelect` styles the combined Appearance panel.

### Complete component anatomy

Every configurable surface accepts styles at the root plus the named Tasty
sub-elements below. The list is generated from the public component registry so
it stays complete when a surface changes.

<!-- component-anatomy:start -->

#### Page shell

- `Document`: `All`, `BlockSpacing`, `Body`, `Control`, `Pointer`, `ResponsiveWidth`, `ResponsiveHeight`, `Hidden`, `PrintHidden`, `DesktopBlock`, `DesktopFlex`, `ScreenReaderOnly`, `RouteAnnouncer`, `Strong`, `Link`, `NarrowBlock`, `MobileBlock`, `Code`, `FocusRing`, `CurrentLink`, `SearchOpen`
- `Layout`: `Islands`
- `PageFrame`: `MainFrame`, `SidebarFrame`, `Columns`
- `MainPane`: None
- `MainContent`: `ContentSpacing`, `Container`, `Panel`
- `HeaderFrame`: None
- `Heading`: None
- `Banner`: `Link`
- `SkipLink`: None

#### Navigation and controls

- `Header`: `Primary`, `Title`, `LogoLink`, `Logo`, `SiteTitle`, `Search`, `SearchElement`, `Tools`, `Social`, `MobileTheme`, `MobileLanguage`
- `HeaderLinks`: `Desktop`, `DesktopLink`, `Link`, `HoverLink`, `PrimaryLink`, `HoverPrimaryLink`, `Trigger`, `HoverTrigger`, `Panel`, `OpenPanel`, `PanelNavigation`, `PanelLink`, `FirstPanelLink`, `Close`, `HoverClose`
- `SearchButton`: `PendingShortcut`, `Label`, `Shortcut`, `NativeIcon`, `Icon`
- `Button`: None
- `Sidebar`: `Backdrop`, `OpenBackdrop`, `MobileHeader`, `MobileHeading`, `HomeLink`, `HomeLogo`, `HomeLabel`, `Close`, `HoverClose`, `CloseIcon`, `CurrentLink`, `Content`, `Tree`, `MobileFooter`, `List`, `Item`, `TopLevelSpacing`, `GroupSpacing`, `NestedItem`, `SectionHeading`, `Control`, `Summary`, `GroupLabel`, `GroupLabelText`, `Link`, `LinkLabel`, `InteractiveControl`, `SummaryMarker`, `Caret`, `ExpandedCaret`, `LinkedSummary`, `GroupLink`, `LinkedSectionHeading`, `SectionLink`, `Badge`, `TopLevelLink`
- `MobileMenuToggle`: `Icon`, `Section`, `Page`
- `MobileNavigationTabs`: `HoverTrigger`, `TriggerLabel`, `Panel`, `OpenPanel`, `PanelTitle`, `Options`, `Checkmark`, `SelectedCheckmark`, `Trigger`, `Marker`, `Caret`, `ExpandedCaret`, `Label`, `List`, `Item`, `Link`, `HoverLink`, `CurrentLink`
- `MobileMenuFooter`: `Social`
- `TopNavigation`: `Scrollbar`, `Link`, `HoverLink`, `CurrentLink`, `ActiveIndicator`
- `TableOfContentsLayout`: `Content`
- `TableOfContents`: `Heading`, `List`, `Item`, `Link`, `LinkLabel`, `HoverLink`, `CurrentLink`
- `MobileTableOfContents`: `Summary`, `List`, `NestedList`, `Item`, `Link`, `HoverLink`, `Focus`
- `Pagination`: `Link`, `PreviousLink`, `NextLink`, `NextIcon`, `NextLabel`, `HoverLink`, `ActiveLink`, `Title`, `LoneNextLink`, `Icon`, `PreviousIconRtl`, `NextIconRtl`
- `VersionSwitcher`: `Trigger`, `HoverTrigger`, `TriggerLabel`, `Caret`, `Panel`, `OpenPanel`, `PanelTitle`, `Options`, `Link`, `HoverLink`, `CurrentLink`, `Checkmark`, `SelectedCheckmark`
- `LanguageSelect`: `Trigger`, `HoverTrigger`, `ActiveTrigger`, `LabelIcon`, `TriggerLabel`, `Caret`, `CompactTrigger`, `CompactLabel`, `CompactCaret`, `Label`, `HoverLabel`, `Select`, `CompactSelect`, `CompactLabelIcon`, `SidebarTrigger`, `Panel`, `SidebarPanel`, `OpenPanel`, `PanelTitle`, `Options`, `Option`, `HoverOption`, `CurrentOption`, `Fallback`, `Checkmark`, `SelectedCheckmark`
- `SocialIcons`: `Link`, `HoverLink`, `Icon`
- `ThemeSelect`: `Trigger`, `HoverTrigger`, `ActiveTrigger`, `Icon`, `Panel`, `OpenPanel`, `Section`, `SectionSpacing`, `SectionLabel`, `Option`, `HoverOption`, `CheckedOption`, `FocusedOption`, `Input`, `OptionIcon`, `Checkmark`, `SelectedCheckmark`

#### Rendered content

- `Markdown`: `Block`, `BlockSpacing`, `HeadingSpacing`, `List`, `CompactItem`, `ListItem`, `DefinitionTerm`, `DefinitionDescription`, `Link`, `HoverLink`, `Quote`, `Rule`, `Details`, `HoverDetails`, `Summary`, `OpenSummary`, `SummaryMarker`, `SummaryIcon`, `OpenSummaryIcon`, `Code`
- `MarkdownHeading`: `Heading`, `Link`, `RevealedLink`, `HoverLink`, `LinkIcon`, `CopiedLink`, `CopiedLinkIcon`, `CopiedIcon`
- `MarkdownCodeBlock`: `Pre`, `CopyButton`, `HoverCopyButton`, `CopiedButton`, `CopyIcon`, `CopiedIcon`, `Code`, `Diff`, `DiffCode`, `DiffLine`, `EmptyDiffLine`, `InsertedLine`, `DeletedLine`, `MarkedLine`, `InsertedMarker`, `DeletedMarker`
- `MarkdownInlineCode`: None
- `MarkdownTable`: `Table`, `Cell`, `LastBodyRowCell`, `HeaderCell`, `Scroll`
- `MarkdownAlert`: `Title`, `FirstContent`
- `SyntaxHighlight`: `Marker`, `Comment`, `Punctuation`, `Keyword`, `String`, `Token`, `Property`, `Number`, `Function`, `Value`, `Operator`, `Text`, `Bg`, `Inserted`, `Deleted`, `Italic`, `Strong`, `Underline`
- `Mermaid`: `Diagram`, `Text`, `MonoText`
- `MermaidSource`: None

#### Authoring components

- `Card`: `Heading2`, `Heading3`, `Paragraph`, `Body`
- `CardGrid`: `Card`
- `Callout`: `Title`, `Body`
- `MovedSection`: `Title`, `Body`
- `CodeGroup`: `List`, `Tab`, `Panel`, `CopyButton`, `CopyIcon`, `Caption`, `Pre`, `Disclosure`, `Summary`
- `CodeTabs`: `List`, `Tab`, `Panel`, `CopyButton`, `CopyIcon`, `Caption`, `Pre`, `Disclosure`, `Summary`
- `Tab`: `Heading`, `Body`
- `Tabs`: `List`, `Tab`, `Panel`
- `Steps`: `Item`, `Marker`
- `Hero`: `Visual`, `DarkVisual`, `LightVisual`, `Stack`, `Copy`, `Title`, `Tagline`, `Actions`, `Action`, `HoverAction`, `PrimaryAction`, `SecondaryAction`, `MinimalAction`, `ActionIcon`
- `Preview`: `Caption`, `Stage`, `Frame`, `Code`, `Summary`, `HoverSummary`, `ActiveSummary`, `Pre`
- `Example`: `Body`, `Showcase`, `Demo`, `Caption`, `Name`, `Toolbar`, `Widths`, `Width`, `Control`, `Stage`, `Viewport`, `Frame`, `ResizeHandle`, `Grip`, `Outcome`, `CodeTabs`
- `SiteLogo`: `Image`, `Light`, `Dark`
- `Logo`: `Svg`, `Mark`
- `PageActions`: `Control`, `Hover`, `Active`, `Focus`, `Pending`, `Status`, `Icon`, `CopyIcon`, `DownloadIcon`
- `Footer`: `Meta`, `MetaLink`, `MetaLinkIcon`, `MetaUpdated`, `Credit`, `CreditLink`
- `PackageVersion`: None

#### Search

- `Search`: `Status`, `Dialog`, `CloseIcon`, `OpenDialog`, `EnteredDialog`, `Backdrop`, `EnteredBackdrop`, `Frame`, `Container`, `Close`, `HoverClose`, `ActiveClose`
- `SearchResults`: `UI`, `Form`, `Field`, `EngineControls`, `Drawer`, `Input`, `Clear`, `Results`, `Result`, `ResultLink`, `SearchIcon`, `ClearIcon`, `SuppressedClear`, `Message`, `List`, `Title`, `Excerpt`, `NestedResult`, `Match`, `More`, `HoverMore`

<!-- component-anatomy:end -->

For theme editors and other tooling, `@tenphi/cookbook` exports
`COOKBOOK_COMPONENT_NAMES`, which publishes the
configuration names and `COOKBOOK_COMPONENT_SUB_ELEMENTS` publishes the
complete sub-element lists. The corresponding TypeScript types are
`CookbookComponentName`, `CookbookComponentSubElementName`,
`CookbookComponentStyles`, `ComponentStyleConfig`, and `ComponentStylesConfig`.
Known configuration names provide editor suggestions for their named
sub-elements.

## States in style maps

Cookbook registers shared Tasty state aliases for `theme.styles`, custom
components, and recipes. Use the default state key `""` for the value outside a
condition.

### Responsive states

Widths use CSS `rem` units; their pixel values depend on the browser's
font-size settings.

| State | Condition     | Typical use                                    |
| ----- | ------------- | ---------------------------------------------- |
| `@sm` | width > 40rem | Pagination links share one row                 |
| `@md` | width ≥ 50rem | Desktop navigation and component layouts       |
| `@lg` | width ≥ 72rem | Desktop table of contents fits beside the page |

The conditions select wider viewports. Use `!@sm` for stacked
pagination, `!@md` for mobile, and `!@lg` when the contents panel does not fit
beside the page. Combine states when needed, for example `@md & !@lg` for the
intermediate layout. Component-specific
thresholds use direct media conditions, such as `@media(w <= 23rem)` for
PackageVersion. Add your own aliases with `theme.states`; redefining a built-in alias also
changes the renderer's responsive layout, so check the whole site when doing so.

Native pseudo-classes need no alias. Use `:popover-open` on a root or
`@own(:popover-open)` for a selected descendant. Cookbook's popovers and drawer
fade and slide by adding `![data-entering] & ![data-exiting]`, the marks UniAria
puts on them as they open and close. Don't rely on `[data-open]` there: a
popover opened before UniAria loads doesn't have it.

### Appearance and motion states

Use these shared aliases to match the site's appearance or respect motion preferences.

| State             | Condition                                                  | Typical use                                 |
| ----------------- | ---------------------------------------------------------- | ------------------------------------------- |
| `@reduced-motion` | `prefers-reduced-motion: reduce`                           | Suppress optional motion                    |
| `@light`          | Explicit light theme, or system light when no theme is set | Match the site's effective light appearance |
| `@dark`           | Explicit dark theme, or system dark when no theme is set   | Match the site's effective dark appearance  |
| `@system-light`   | `prefers-color-scheme: light`                              | Read the system preference directly         |
| `@system-dark`    | `prefers-color-scheme: dark`                               | Read the system preference directly         |

Use `@light` and `@dark` in component styles and in document rules that style
the root itself. They check the page root's `data-theme` attribute and use the
system preference only when that attribute is absent. Keep scheme media queries
in the shared state definitions instead of repeating them in style objects.

### Interaction states

| State      | Condition                                   | Typical use                        |
| ---------- | ------------------------------------------- | ---------------------------------- |
| `@pressed` | `:active` with `:hover` or `:focus-visible` | Pressed fills of buttons and links |

Use `@pressed` instead of `:active` for pressed styles, and `@own(@pressed)` in
a sub-element. A touch that starts a scroll sets `:active` without `:hover`,
and iOS Safari can leave it set, so a plain `:active` style can stay on after
the finger lifts. Put the pressed value after the hover value in one state map,
or exclude it from a separate hover rule with `!@own(@pressed)`: a hover rule
in another sub-element can otherwise win while the control is pressed.

### Prose states

Markdown styles share three conditions that skip elements inside isolated
sections marked `data-not-content`, while preserving surrounding prose in the
same Markdown root:

| State            | Selects                                                                          |
| ---------------- | -------------------------------------------------------------------------------- |
| `@prose`         | Any selected element outside isolated sections                                   |
| `@prose-block`   | A block that follows block content, including linked Cards (`data-block`)        |
| `@prose-heading` | An element that does not directly follow a heading (`h1`–`h6` or `data-heading`) |

### State maps

Overrides follow Tasty's
[state-map merge semantics](https://tasty.style/docs/dsl#extending-vs-replacing-state-maps).
Keep `$` selectors structural and put attribute or pseudo-class conditions in
property state maps. Use `@own(...)` for a descendant's state and ordinary
state keys for the component root. A sub-element cannot target its containing
element: use root state maps for callout kinds, hover/active buttons, compact
selectors, and syntax wrapping. Use Tasty element names such as `Primary > Search`
instead of spelling out `[data-element="Primary"] > [data-element="Search"]`.
For a state on the owning root, use a plain key: `MarkdownCodeBlock.DiffCode`
sets `display: { diff: "block" }` for a diff code block. When a structurally
selected element needs its own condition, use `@own(...)`:
`HeaderLinks.FirstPanelLink` selects `Panel a` and adds its padding under
`@own(:first-child)`, instead of a `Panel a:first-child` selector.

A scalar override replaces the property's
whole state map; use the matching state key without a default entry to change
only that branch. `"": null` omits a declaration outside a condition. For
conditional `display`, `"": null` is also supported, including styles with
`flow` or `gap`.

For a compact language selector, customize the root with
`LanguageSelect: { border: { "[data-compact]": "4px solid #border" } }`.
Likewise, customize code wrapping
with `SyntaxHighlight: { whiteSpace: { "[data-syntax-wrap]": "pre-wrap" } }`.
Syntax category sub-elements such as `Keyword` target descendant spans; use
`SyntaxHighlight.color["[data-syntax-keyword]"]` when customizing the containing
code element itself.

A sub-element whose selector ends in a pseudo-element, such as
`Pagination.NextIcon` (`a[rel="next"]::before`), keeps the conditions on the
element it belongs to in that selector. Its `@own(...)` states describe the
pseudo-element itself, so Tasty ignores modifier, attribute, and tree-position
states there.

Four empty legacy hooks keep a condition in their selector, so their styles
apply only under it: `LanguageSelect.HoverLabel` (on hover),
`LanguageSelect.CompactSelect` and `LanguageSelect.CompactLabelIcon` (in the
compact selector), and `Pagination.LoneNextLink` (a Next link without a
Previous link). Use state maps in your own definitions.

Heading levels are states of the same element. Customize them through a root
property map such as `Heading: { textWrap: { "": "balance", ":is(h1)": "pretty" } }`.
Markdown heading wrappers use `level=h1` through `level=h6` as root states.

For example, these overrides combine plain values with a descendant state:

```ts
theme: {
  styles: {
    ThemeSelect: {
      Trigger: {
        border: "#border-strong"
      },
      Panel: {
        padding: "1x",
        shadow: "0 1rem 3rem #shadow"
      }
    },
    TopNavigation: {
      Link: { preset: "body" },
      CurrentLink: { color: { '@own([aria-current="page"])': "#heading" } }
    },
    Sidebar: {
      LinkLabel: { whiteSpace: "normal" }
    },
    TableOfContents: {
      LinkLabel: { whiteSpace: "normal" }
    },
    MobileMenuToggle: {
      Page: { color: "#accent-text" }
    }
  }
}
```

## Common customizations

### Header control shape

Header buttons and the mobile drawer close button use the independent
`$header-control-radius` token, which defaults to `999px` for pill and circular
shapes. Set it to `8px` for the same corners as the default content controls:

```ts
theme: {
  tokens: { "$header-control-radius": "8px" }
}
```

`$radius` continues to control code-copy buttons, navigation items, and other
content controls. Individual `theme.styles` overrides still take precedence.
The mobile header divider spans the viewport while its content keeps the
configured horizontal padding.

### Shared page surfaces

Each bridge has a complete base style tree; supply only the properties you
want to change. Sub-elements keep their selectors and all other defaults.
For example, a compact search dialog and quieter pagination need no CSS:

```ts
theme: {
  styles: {
    Search: { Dialog: { inlineSize: { "": "0 90% 32rem", "!@md": "100%" } } },
    SearchResults: { ResultLink: { color: "#accent-text" } },
    Pagination: { Link: { padding: "1.5x", fill: "#surface" } },
    Banner: { padding: "1x 2x" },
    Markdown: {
      Quote: {
        color: { "@prose": "#text" },
        inlinePadding: { "@prose": "3x start" },
      },
    },
  },
}
```

`Document` owns resets, base typography, generic controls, responsive media,
and accessibility utilities. `MainPane` and `MainContent` own the content
layout. `Markdown` owns prose, lists, links, quotations, and disclosure
anatomy. `Search` owns the dialog; `SearchResults` owns the search field and
Pagefind results UI.
`MarkdownAlert` styles rendered alert blockquotes; `Card`, `CardGrid`,
`Callout`, and `Steps` style Cookbook components. `Callout` reads its colors from the root
`#callout-border`, `#callout-text`, and `#callout-surface` tokens, which change
per kind through `[data-kind="tip"]`, `"caution"`, and `"danger"` states.

### Block spacing

Block spacing uses `$margin-block-start` and `$margin-block-end` tokens. The
owning `blockMargin` consumes both tokens, and a surrounding prose/layout rule
changes only the start token. For example, `Callout: { "$margin-block-end": "3x" }`
changes the end spacing while retaining Markdown's spacing before the callout.
Document foundations reset these tokens on every element to prevent inheritance
into nested content. Markdown's spacing stops at component anatomy:
`Tabs.Panel`, `Tab.Body`, `Card.Body`, and `CardGrid.Card` reset both tokens,
so tab panels, card bodies, and cards in a grid keep their component gaps. Set the start token on
those sub-elements to add space back. For content-panel padding, use `MainContent.Panel`'s
`$padding-block-start` and `$padding-block-end` tokens in the same way.
`MainContent.Panel`, `Container` and `ContentSpacing` style only the layout's
panels, the content area's own children, so a component in a page that names
its parts `Panel` or `Container` keeps its own styles.

### Code blocks and syntax highlighting

Code fences use the `MarkdownCodeBlock` style tree. Its root
`$copy-button-size` defaults to `2rem`; the copy control and vertical padding
share it, keeping equal top, right, and bottom insets on one-line snippets. The
padding follows the `code` preset's line height. Override it with
`theme.styles.MarkdownCodeBlock` when changing the control size or code layout.
`CodeGroup` and an Example's sources keep that tree inside `CodeTabs`: each
panel is the code's surface, styled by `CodeTabs.Pre`, and the tab row ends
with one copy control for the open tab, as tall as the tabs beside it. The tab
styles build on each other: `theme.styles.Tabs` reaches authored tabs, code
groups and Example sources, `theme.styles.CodeTabs` code groups and Example
sources, and `theme.styles.CodeGroup` only code groups.

Shiki classifies code; Tasty renders every token using Glaze's semantic syntax
colors. Customize token rules with `theme.styles.SyntaxHighlight`, or their
colors with `theme.palette` (for example `syntax-keyword`). The default
`syntax-bg` stays white in light mode and takes a slight brand-hued tint, close
to the page background's saturation, in dark mode. Set
`theme.palette["syntax-bg"]` to give code its own color seed;
syntax text and token contrast resolve against that surface. Code fences, including
MDX and diff blocks, use the `.tasty-code` root class, `data-syntax-*` modifiers, and
`data-diff` on the owning code-block wrapper. Diff lines carry
`data-inserted`/`data-deleted` with `data-element="Line"`. Lines a fence marks
with [`{2}`, `ins=` or `del=`](./authoring.mdx#code-from-files) also set
`data-diff`, carry `data-marked`, `data-inserted` or `data-deleted`, and add
`data-line-marks` to the wrapper, which `InsertedMarker` and `DeletedMarker`
use to draw the `+` and `-` the code itself lacks. Custom Shiki
transformers may add root classes; token anatomy and state use identities or
modifiers. Unsupported token classes or inline declarations fail with a
configuration hint.

### Heading links

On wider layouts, heading permalinks sit to the left of the heading and are
revealed on heading hover or keyboard focus. On mobile they stay visible and
inline so the target is not clipped by the narrower content gutter. Customize
the behavior with `MarkdownHeading.Link`, `MarkdownHeading.RevealedLink`, and
`MarkdownHeading.LinkIcon`. The `#` icon scales with its heading and stays
centered in the link target across heading levels and screen widths.

Activating a heading link copies the full page URL with that section's fragment
without scrolling or changing the current URL. A checkmark and screen-reader
status confirm the copy; clipboard failures are announced. Modified clicks and
links without JavaScript retain native anchor behavior. Customize the
confirmation with `MarkdownHeading.CopiedLink`, `MarkdownHeading.CopiedLinkIcon`
(the hidden original icon), and `MarkdownHeading.CopiedIcon` (the checkmark).

### Previews and the style boundary

The production build rejects style attributes, style blocks (including inside
shadow-root templates), and non-Tasty stylesheets throughout documentation HTML.
It parses actual markup, so escaped examples and strings in scripts are allowed.
The explicit exception is the separate document in a sandboxed `Preview` or
`Example` iframe; it cannot access its parent's origin. Configure its size with
`theme.styles.Preview.Frame` (`theme.styles.Example.Frame` for examples), or
one preview's minimum height with its `height` prop. For a preview that runs scripts, a client script sets the frame's
`height` to its content plus its `buffer` prop, within the frame's `min-height`
and `max-height` (by default `10rem` and the window's height). The
documentation shell works under the CSP directive `style-src-attr 'none'`: it
blocks style attributes in markup, not the script's style changes. A host's CSP
may also restrict the preview document; when using that directive, authored
previews must use style blocks rather than style attributes.

## Static behavior

Documentation content, navigation, headings, code, and images remain readable
without client JavaScript. Search, mobile navigation, copy controls, appearance
persistence, and executable previews enhance the static output. Styles stay on
the server; see
[Keep styling on the server](./customization-rules.md#keep-styling-on-the-server).

### Appearance and navigation

The Appearance button in the desktop and mobile header opens one panel with
Color scheme and Contrast sections. Color scheme offers Light, Dark, and Auto;
Contrast offers Normal, High, and Auto. Each preference is independent, and
selections are saved in the browser. The panel supports keyboard navigation,
Escape, and outside-click dismissal. The Appearance, Language, Version, section,
and mobile links popovers each fade and scale vertically from 96% to 100% over
120ms when opening and closing. Reduced motion disables the transition. Customize the
Appearance states with
`theme.styles.ThemeSelect.Panel` and `OpenPanel`; the root `$popover-transition`
token controls the duration. Contrast can follow the system, force the
normal palette, or activate the Glaze high-contrast palette.
System mode responds to `prefers-contrast: more`; an explicit selection is
persisted and takes precedence over that media query.

Interactive controls step up exactly one surface level: a control on `surface`
uses `surface-2`, while a control on `surface-2` uses `surface-3`. Hover and
pressed states build on that elevated surface without changing the border.
Pressed states use `@pressed`, so a touch that scrolls the page leaves
controls at rest. Inputs stay on their surrounding surface so their border remains the visual
boundary. Primary buttons and selected navigation use the fixed-mode
`accent-surface` and its paired light `accent-surface-text`. The brand fill
keeps its polarity in dark mode while Glaze adjusts it to preserve label
contrast.

Page navigation keeps Next first in the keyboard order. It appears above
Previous on narrow screens; wider layouts show Previous at the start and Next
at the end.

### Responsive header and navigation

The header uses `#header`, generated from `theme.palette.header` (or the page
surface) at 70% opacity in all four appearance modes, with a backdrop blur set
by the root `$backdrop-blur` token (default `16px`).
Customize the outer bar with `theme.styles.HeaderFrame`, its contents with
`Header`, and header buttons with `HeaderLinks` and `SearchButton`.

Below 50rem, page navigation moves into a header row and opens a left drawer.
`MobileMenuToggle.Section` and `Page` style its breadcrumb labels. The drawer
keeps the logo, title, close button, and `MobileNavigationTabs` Select in a static
`Sidebar.MobileHeader`, with social links and language selection in a static
`Sidebar.MobileFooter`. Borders separate both sections from the independently
scrolling active navigation tree (`Sidebar.Tree`). The section Select uses the
same popover control as language and version selection. Its `Label`, `List`,
`Item`, `Link`, `HoverLink`, and `CurrentLink` customization names remain available
on the Select anatomy; `Marker` is retained as a compatibility hook.
The drawer slides in and out over the root
`$sidebar-transition` duration (default `120ms`) and
disables motion when the reader prefers reduced motion. Its mobile shadow uses
the Glaze `shadow`-typed `#shadow` token. Customize the movement and shadow through
`theme.styles.Sidebar`, and the underlay through `Sidebar.Backdrop` and
`OpenBackdrop`. `theme.palette.overlay` supplies the underlay declaration, which defaults
to black at 50% opacity. Glaze resolves it in `static` mode, which skips scheme
adaptation, so it stays black in dark and high-contrast schemes.
Icon buttons retain their plain desktop appearance on mobile. More uses
left-aligned navigation links with a `1bw` gap, without primary button variants.
`HeaderLinks.PanelLink` styles the menu rows; `FirstPanelLink` reserves space
for the close button. The inset divider above the tabs belongs to `TopNavigation`.

The desktop table of contents is hidden below 72rem. Set
`tableOfContents: { mobile: true }` to show an optional compact disclosure there.
On desktop, the current section is marked as the page scrolls and its link stays
visible in a long contents list. Customize its appearance with
`theme.styles.TableOfContents.CurrentLink`.
`MobileTableOfContents` owns its summary and links; `TableOfContentsLayout`
controls placement. `Layout` controls shared
navigation dimensions and the drawer's scroll lock; `PageFrame` styles the
page container and content columns.

### Search dialog

Search uses an owned, keyboard-accessible dialog and server-rendered input so
the first opening can focus the field immediately on mobile. Pagefind's indexing
and results UI load lazily. Customize the field with `SearchResults.Field`,
`Input`, and `Clear`; `EngineControls` hides Pagefind's duplicate controls.
Closing waits for the dialog's fade transition, with reduced motion respected.
The fullscreen mobile dialog has no dimmed or blurred backdrop; the backdrop
transition applies only to wider layouts.
