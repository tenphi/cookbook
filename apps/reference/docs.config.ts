import { defineDocsConfig } from "@tenphi/cookbook/config";
import cookbookPackage from "../../packages/facade/package.json" with { type: "json" };
import { translations } from "./translations.js";

const logo = "./apps/reference/cookbook.svg";

export default defineDocsConfig({
  root: "../..",
  site: {
    title: "Cookbook",
    logo,
    favicon: { source: logo, background: "#fff9ee" },
    version: cookbookPackage.version,
    description:
      "Build a static Astro documentation site from existing files with a theme that fits your product.",
    url: "https://cookbook.tenphi.me",
    repository: "https://github.com/tenphi/cookbook",
    seo: {
      image: {
        src: "/social.jpg",
        alt: "Cookbook — Docs, fresh from your repo.",
        width: 1200,
        height: 630,
      },
    },
    headerLinks: [
      { label: "Examples", link: "/examples" },
      {
        label: "Changelog",
        link: "https://github.com/tenphi/cookbook/releases",
        newTab: true,
      },
      { label: "Get started", link: "/getting-started", variant: "primary" },
    ],
  },
  head: [
    {
      tag: "script",
      attrs: {
        defer: true,
        src: "https://umami.tenphi.me/script.js",
        "data-website-id": "084ca820-b3e3-440d-bf91-c246cf60da48",
      },
    },
  ],
  editLink: {
    baseUrl: "https://github.com/tenphi/cookbook/edit/main/",
  },
  lastUpdated: true,
  locales: {
    root: { label: "English", lang: "en" },
    es: { label: "Español", lang: "es" },
    ru: { label: "Русский", lang: "ru" },
    ja: { label: "日本語", lang: "ja" },
    zh: { label: "简体中文", lang: "zh-Hans" },
  },
  defaultLocale: "root",
  translations,
  components: { overrides: { Hero: "./Home.astro" } },
  content: {
    sources: [{ glob: "docs/**/*.{md,mdx}", base: "docs" }],
  },
  navigation: {
    /*
      One set of docs for people and their coding agents. Agents do not use
      the sidebar: they start at /agents through llms.txt, the installed docs,
      and the prompts on /ai-agents. The AI agents group holds those pages.
    */
    tabs: [
      {
        label: "Guide",
        link: "/",
        items: [
          "/",
          {
            label: "Start",
            items: ["/getting-started", "/comparison", "/examples"],
          },
          {
            label: "AI agents",
            items: ["/ai-agents", "/agents", "/agent-harness"],
          },
          {
            label: "Author",
            items: ["/content-sources", "/site-navigation", "/authoring"],
          },
          {
            label: "Customize",
            items: [
              "/recipes",
              "/theme-and-components",
              "/fonts-and-typography",
              "/custom-components",
              "/customization-rules",
            ],
          },
          { label: "Extend", items: ["/plugins"] },
          { label: "Publish", items: ["/deployment"] },
          {
            label: "Maintain",
            items: ["/migration", "/quality-checks", "/troubleshooting"],
          },
        ],
      },
      {
        label: "Reference",
        link: "/configuration",
        items: [
          "/configuration",
          "/component-styles",
          "/publishing",
          "/cli",
          "/architecture",
        ],
      },
    ],
  },
  theme: {
    brand: { from: "#5166cf" },
    palette: {
      surface: { tone: 98, saturation: 0.05 },
      text: {
        base: "surface",
        tone: 6,
        saturation: 0.1,
        contrast: { wcag: [7, 10] },
      },
      heading: {
        base: "surface",
        tone: [4, 0],
        saturation: 0.14,
        contrast: { wcag: [7, 10] },
      },
      "text-soft": {
        base: "surface",
        tone: [25, 10],
        saturation: 0.05,
        contrast: { wcag: [4.5, 7] },
      },
      "cookbook-lavender": { hue: 278, tone: 92, saturation: 0.72 },
      "cookbook-peach": { hue: 48, tone: 92, saturation: 0.76 },
      "cookbook-mint": { hue: 160, tone: 93, saturation: 0.62 },
      "cookbook-butter": { from: "#ffda67" },
      "cookbook-periwinkle": { from: "#93a5ff" },
      "cookbook-rose": { from: "#ff9f9e" },
    },
    tokens: {
      "$layout-width": "87.5rem",
      "$content-width": "58rem",
      "$sidebar-width": "17.5rem",
      "$home-width": "75rem",
    },
    presets: {
      "site-name": {
        fontWeight: 770,
        fontSize: "clamp(1.25rem, 2.2vw, 1.75rem)",
        letterSpacing: "-0.025em",
        lineHeight: 1.1,
      },
      "hero-title": {
        fontWeight: 780,
        fontSize: "min(13.45cqi, 5.75rem)",
        letterSpacing: "-0.028em",
        lineHeight: 1.03,
      },
      "translated-title": {
        fontWeight: 760,
        fontSize: "min(10.5cqi, 4.5rem)",
        letterSpacing: "-0.02em",
        lineHeight: 1.15,
      },
      "hero-tagline": {
        fontSize: "clamp(1.1rem, 1.55vw, 1.375rem)",
        lineHeight: 1.5,
        letterSpacing: "-0.012em",
      },
      "home-action": { fontWeight: 680, lineHeight: 1.35 },
      "home-feature": {
        fontWeight: 710,
        fontSize: "clamp(1.3rem, 2vw, 1.675rem)",
        letterSpacing: "-0.024em",
        lineHeight: 1.15,
      },
    },
    states: {
      // The localized links include a note that the linked page is in English.
      // Keep them in the More menu where their full labels can wrap.
      "@compact-links": "!@lg | @root(!:lang(en))",
      "@home-nav": "@root(has-hero) & @lg",
    },
    styles: {
      Layout: {
        "$docs-nav-height": { "has-hero & @lg": "4.75rem" },
      },
      Header: {
        inlineSize: { "@root(has-hero)": "0 100% $home-width" },
        flow: { "@home-nav": "row" },
        alignItems: { "": null, "@home-nav": "center" },
        gap: { "": null, "@home-nav": "2x" },
        Primary: {
          display: { "@home-nav": "contents" },
          gap: { "@home-nav": "0", "@media(w < 23rem)": "0.375x" },
        },
        Title: { flexShrink: "0" },
        SiteTitle: { preset: "site-name" },
        Tools: { order: { "": null, "@home-nav": "2" } },
      },
      PackageVersion: { hide: { "!@lg": true } },
      HeaderLinks: {
        order: { "@home-nav": "1" },
        Desktop: { hide: { "@compact-links": true } },
        Trigger: { hide: { "@compact-links": false } },
        DesktopLink: {
          hide: { "": null, "@home-nav & @own(variant=primary)": true },
        },
      },
      TopNavigation: {
        blockBorder: { "@home-nav": "0" },
        inlineSize: { "@home-nav": "auto" },
        flexShrink: { "": null, "@home-nav": "0" },
        Link: {
          blockPadding: "1x",
          preset: "small / strong",
        },
        ActiveIndicator: { hide: { "": null, "@home-nav": true } },
      },
      SearchButton: {
        inlineMargin: { "@home-nav": "auto" },
        inlineSize: { "@home-nav": "0 92% 18rem" },
      },
      SiteLogo: {
        blockSize: { "": "2.75rem", "!@md": "2rem" },
      },
      MainContent: {
        Container: {
          inlineSize: { "@root(has-hero)": "max $home-width" },
        },
      },
      Markdown: {
        inlineSize: { "": null, "@root(has-hero)": "max $content-width" },
        inlineMargin: { "": null, "@root(has-hero)": "auto" },
        List: {
          display: { "": null, "@root(has-hero)": "grid" },
          gridColumns: {
            "": null,
            "@root(has-hero) & @sm": "repeat(2, minmax(0, 1fr))",
          },
          gap: { "": null, "@root(has-hero)": "2x 5x" },
          inlinePadding: { "@root(has-hero)": "0" },
          listStyle: { "": null, "@root(has-hero)": "none" },
        },
        ListItem: {
          blockPadding: { "": null, "@root(has-hero)": "2x start" },
          blockBorder: {
            "": null,
            "@root(has-hero)": "1bw solid #border start",
          },
        },
        CompactItem: {
          "$margin-block-start": { "@root(has-hero)": "0" },
        },
      },
      Footer: {
        inlineSize: { "": null, "@root(has-hero)": "max $content-width" },
        inlineMargin: { "": null, "@root(has-hero)": "auto" },
      },
    },
  },
});
