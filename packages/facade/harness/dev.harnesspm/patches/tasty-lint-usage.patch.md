## After you change styles

- Lint the style modules you changed and fix every `tasty/*` problem: `tasty-lint:check <files>`.
- In a Cookbook site, the rules see Cookbook's styling helpers and the site's theme names only through a `tasty.config.ts` built with `createValidationConfig(docs.theme)` from `@tenphi/cookbook/eslint-plugin`, as the "Custom components" page shows. Without it, they check nothing in a Cookbook site, and `tasty-lint:check` notes each file you name that it found no styles in (files it finds in a folder get no note, so name the files you changed). In a Yarn site, the tool and the edit hook also need `eslint` as a dev dependency, which Yarn does not install with Cookbook.
- In a Cookbook site, the rules do not read `theme.styles`, `theme.customStyles` or `theme.recipes` in `docs.config.ts`, and neither `cookbook doctor` nor the build checks their values. Do not lint that file: check each changed object with `tasty:styles`, as the Tasty rule shows.
- Read a rule's page only when it reports: its message says what to change.
