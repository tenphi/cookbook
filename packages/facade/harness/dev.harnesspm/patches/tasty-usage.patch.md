## Checking styles

- To see the CSS that styles produce, run `tasty:styles '<json>' --setup <module that calls configure()>`. `tasty:config` and `tasty:config-sync` take the same `--setup`.
- In a Cookbook site, the module is `@tenphi/cookbook/harness/dev.harnesspm/theme.mjs`: run the tools from the folder with `docs.config.ts`, which `-C` does not change. The module loads the site's tokens, units, presets and states as a Cookbook build does.
- With that module, `tasty:styles` also warns about each `#color` or `$token` name that neither the site's theme nor Cookbook's components define. `tasty:config` lists the site's names, but not the ones a component defines on its own root, such as `#callout-text`: the "Component styles" page names those, and `tasty:styles` counts them as defined.
