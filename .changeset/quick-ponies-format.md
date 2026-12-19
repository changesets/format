---
"@changesets/format": minor
---

Add `vite-plus` formatter support (`vp fmt`)

Auto-detects Vite+ projects (via the `vite-plus` package in `node_modules`) and formats
generated changesets and changelogs with `vp fmt`, matching the project's configured
formatter and settings. Can also be selected explicitly with `format: "vite-plus"` in
`.changeset/config.json`.
