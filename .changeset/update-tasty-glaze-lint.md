---
"@tenphi/docs": patch
"@tenphi/renderer": patch
"@tenphi/cookbook": patch
---

Update Tasty to 3.26.0, Glaze to 3.5.2 and the Tasty ESLint plugin to 1.26.0. The generated CSS of a site looks the same.

For coding agents: Tasty's and Glaze's harness tools now run each package's own command, so they need `@harnesspm/cli` 0.24.0 or later; an older one skips them with a warning. Tasty adds `tasty:config` and `tasty:config-sync`, and Cookbook's patch of Tasty's "Checking styles" says that both take the same `--setup` as `tasty:styles`, and that `tasty:config` leaves out the names Cookbook's components define on their own roots.
