---
"@tenphi/cookbook": minor
---

The agent harness declares two tools, `cookbook:doctor` and `cookbook:check-build`. They run the site's `cookbook doctor` and `cookbook check-build`, so agents find them in `AGENTS.md` and `help`, and once the person trusts `@tenphi/cookbook` and runs `npx -y @harnesspm/cli approve`, they run without a prompt. Run them from the site's folder, or add `--root <folder>`. They need `@harnesspm/cli` 0.24.0 or later: an older one skips them with a warning on every `sync`, and the rest of the harness still works. The Glaze patch and the `glaze-theme` skill now name `cookbook:doctor`, with `npx @tenphi/cookbook doctor` until the person trusts Cookbook.
