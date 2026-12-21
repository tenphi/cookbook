import { defineComponent } from "@tenphi/cookbook/styling";

// Reference site only. theme.customStyles.Home can override Hero, Copy, Title,
// Accent, Underline, Tagline, Actions, Action, Chef, Features, Feature, Label,
// Arrow, Drawing and Paint.
export const Home = defineComponent("Home", {
  styles: {
    Hero: {
      display: "grid",
      gridColumns: {
        "": "minmax(0, 1.4fr) minmax(0, 1fr)",
        "!@md": "minmax(0, 1fr)",
      },
      alignItems: "center",
      gap: { "": "2x", "!@md": "4x" },
      blockPadding: {
        "": "clamp(2x, 2.5vw, 5x) start, clamp(5x, 4.5vw, 9x) end",
        "!@md": "2x start, 4x end",
      },
    },
    Copy: {
      containerType: "inline-size",
      display: "flex",
      flow: "column",
      gap: "clamp(2.5x, 2.25vw, 4x)",
      alignItems: { "": "flex-start", "!@md": "center" },
      textAlign: { "": "start", "!@md": "center" },
    },
    Title: {
      $: "h1",
      margin: "0",
      preset: {
        "": "hero-title",
        "@root(!:lang(en))": "translated-title",
      },
      textWrap: "balance",
      overflowWrap: "anywhere",
    },
    Accent: {
      $: "h1 em",
      position: "relative",
      color: { "": "#accent-surface", "@dark": "#accent-text" },
      preset: "inherit",
    },
    Underline: {
      $: "h1 em::after",
      content: '""',
      position: "absolute",
      inset: "3% left, -0.07em bottom",
      inlineSize: "96%",
      blockSize: "0.12em",
      blockBorder: "0.055em solid #current start",
      radius: "50%",
      transform: "rotate(-3deg)",
    },
    Tagline: {
      margin: "0",
      inlineSize: "max 42ch",
      preset: "hero-tagline",
      color: "#text-soft",
      textWrap: "balance",
    },
    Actions: {
      display: "flex",
      flow: "row wrap",
      gap: "1.5x",
      justifyContent: { "": "flex-start", "!@md": "center" },
    },
    Action: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "1.25x",
      preset: "home-action",
      textDecoration: "none",
      blockSize: "min $control-height",
      padding: { "": "1.75x 3x", "!@sm": "1.5x 2x" },
      radius: "round",
      color: {
        "": "#text",
        "@own(variant=primary)": "#accent-surface-text",
      },
      border: {
        "": "1bw solid #border-strong",
        "@own(variant=primary)": "1bw solid #accent-surface",
      },
      fill: {
        "": "#surface-2",
        "@own(:hover)": "#surface-2-hover",
        "@own(@pressed)": "#surface-2-pressed",
        "@own(variant=primary)": "#accent-surface",
      },
      shadow: {
        "": "$button-shadow",
        "@own(variant=primary)": "$button-primary-shadow",
      },
      filter: { "": null, "@own(variant=primary & :hover)": "brightness(0.9)" },
      transition: "fill, filter",
    },
    Chef: {
      display: "block",
      justifySelf: "center",
      inlineSize: { "": "0 94% 29rem", "!@md": "0 68% 18rem" },
      blockSize: "auto",
      // Separate the black outlines from dark backgrounds.
      filter: {
        "": null,
        "@dark":
          "drop-shadow(0 0 0.06rem #heading) drop-shadow(0 0 0.04rem #heading)",
      },
    },
    Features: {
      display: "grid",
      gridColumns: {
        "": "repeat(3, minmax(0, 1fr))",
        "!@md": "minmax(0, 1fr)",
      },
      gap: { "": "clamp(2x, 1.6vw, 3x)", "!@md": "2x" },
      blockPadding: "6x end",
    },
    Feature: {
      position: "relative",
      display: "block",
      padding: "clamp(3x, 2.2vw, 4x)",
      textWrap: "pretty",
      radius: "3r",
      textDecoration: "none",
      color: "#text",
      fill: {
        "": "#cookbook-peach",
        "@own(tone=lavender)": "#cookbook-lavender",
        "@own(tone=mint)": "#cookbook-mint",
      },
      shadow: { "": "none", "@own(:hover)": "inset 0 0 0 2bw #heading" },
      transition: "shadow",
    },
    Arrow: {
      $: "Feature::after",
      content: '"↗"',
      position: "absolute",
      inset: "3x top right",
      preset: "h3",
    },
    Label: {
      display: "block",
      preset: "home-feature",
      blockMargin: "2.5x start, 1x end",
    },
    Drawing: {
      display: "block",
      inlineSize: "5.5rem",
      blockSize: "auto",
      svgFill: "none",
      stroke: "#text",
      strokeWidth: "3",
      strokeLinecap: "round",
      strokeLinejoin: "round",
    },
    Paint: {
      $: "Drawing *",
      svgFill: {
        "": null,
        "@own(paint=paper)": "#surface",
        "@own(paint=yellow)": "#cookbook-butter",
        "@own(paint=blue)": "#cookbook-periwinkle",
        "@own(paint=pink)": "#cookbook-rose",
      },
    },
  },
});
