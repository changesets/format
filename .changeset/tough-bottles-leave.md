---
"@changesets/format": patch
---

Fix Biome formatting by invoking the `biome` executable instead of the `@biomejs/biome` package name, and prevent `npx` from downloading formatters that are not installed locally
