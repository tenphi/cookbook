## Checking styles

- After `pnpm build`, run `tasty:styles '<json>' --setup @tenphi/cookbook/harness/dev.harnesspm/theme.mjs` from `apps/reference`. It prints the CSS with the reference site's tokens, units, presets and states, read from the built `dist/` folders, and warns about each `#color` or `$token` name that neither the reference theme nor Cookbook's components define. A component's own names come from `COMPONENT_TOKENS` in `packages/renderer/src/theme/component-tokens.ts`.
- `tasty:config` and `tasty:config-sync` take the same `--setup`. `tasty:config` lists the reference site's names, without the components' own. `packages/renderer/tasty.config.mjs` lists Cookbook's names for lint, and `packages/renderer/src/eslint-plugin.test.ts` keeps them equal to the default theme.
