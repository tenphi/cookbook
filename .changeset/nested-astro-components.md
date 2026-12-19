---
"@tenphi/renderer": patch
"@tenphi/cookbook": patch
---

MDX pages can import `Example` and other components from `@tenphi/cookbook/components` when the Astro site has its own `package.json` and Cookbook is installed in a parent folder. Building the site no longer fails with an unknown `.astro` file extension.
