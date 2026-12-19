import type { Agent } from "package-manager-detector";
import { packageManagerExecute, spawnProcess } from "./utils.ts";

export type FormatterName = "prettier" | "biome" | "oxfmt" | "deno" | "dprint" | "vite-plus";

export interface ConfigFileWithKey {
  file: string;
  key: string;
}

export interface FormatterFormatContext {
  cwd: string;
  getPackageManager(): Promise<Agent>;
}

export interface Formatter {
  name: FormatterName;
  /**
   * The formatter's main npm package name, used to find the formatter in node_modules
   */
  packageName?: string;
  /**
   * The formatter's config files
   */
  configFiles: (string | ConfigFileWithKey)[];
  format: (patterns: string[], ctx: FormatterFormatContext) => Promise<void>;
}

const prettier: Formatter = {
  name: "prettier",
  packageName: "prettier",
  // https://prettier.io/docs/configuration
  configFiles: [
    ".prettierrc",
    // standard
    ".prettierrc.json",
    ".prettierrc.yml",
    ".prettierrc.yaml",
    ".prettierrc.json5",
    // js
    ".prettierrc.js",
    "prettier.config.js",
    ".prettierrc.ts",
    "prettier.config.ts",
    // mjs
    ".prettierrc.mjs",
    "prettier.config.mjs",
    ".prettierrc.mts",
    "prettier.config.mts",
    // cjs
    ".prettierrc.cjs",
    "prettier.config.cjs",
    ".prettierrc.cts",
    "prettier.config.cts",
    // others
    ".prettierrc.toml",
    { file: "package.json", key: "prettier" },
  ],
  async format(files, ctx) {
    const pm = await ctx.getPackageManager();
    await packageManagerExecute(
      pm,
      ["prettier", "--write", "--no-error-on-unmatched-pattern", ...files],
      ctx.cwd,
    );
  },
};

const biome: Formatter = {
  name: "biome",
  packageName: "@biomejs/biome",
  // https://biomejs.dev/guides/configure-biome/#configuration-file-resolution
  configFiles: ["biome.json", "biome.jsonc", ".biome.json", ".biome.jsonc"],
  async format(files, ctx) {
    const pm = await ctx.getPackageManager();
    await packageManagerExecute(
      pm,
      ["@biomejs/biome", "format", "--write", "--no-errors-on-unmatched", ...files],
      ctx.cwd,
    );
  },
};

const oxfmt: Formatter = {
  name: "oxfmt",
  packageName: "oxfmt",
  // https://oxc.rs/docs/guide/usage/formatter/config.html
  configFiles: [".oxfmtrc.json", ".oxfmtrc.jsonc", "oxfmt.config.ts", "oxfmt.config.mts"],
  async format(files, ctx) {
    const pm = await ctx.getPackageManager();
    await packageManagerExecute(
      pm,
      ["oxfmt", "--write", "--no-error-on-unmatched-pattern", ...files],
      ctx.cwd,
    );
  },
};

const deno: Formatter = {
  name: "deno",
  // https://docs.deno.com/runtime/reference/cli/fmt/#configuring-the-formatter
  configFiles: ["deno.json", "deno.jsonc"],
  async format(files, ctx) {
    await spawnProcess("deno", ["fmt", "--permit-no-files", ...files], ctx.cwd);
  },
};

const dprint: Formatter = {
  name: "dprint",
  packageName: "dprint",
  // https://dprint.dev/setup/#manual-setup
  configFiles: ["dprint.json", "dprint.jsonc", ".dprint.json", ".dprint.jsonc"],
  async format(files, ctx) {
    // NOTE: dprint could be installed in many ways globally, but for all the tools here, we assume
    // that they're installed locally in node_modules for now.
    const pm = await ctx.getPackageManager();
    await packageManagerExecute(pm, ["dprint", "fmt", "--allow-no-files", ...files], ctx.cwd);
  },
};

const vitePlus: Formatter = {
  name: "vite-plus",
  packageName: "vite-plus",
  // https://viteplus.dev/guide/fmt#configuration
  // Detected via the `vite-plus` package in node_modules (vite.config.ts is too generic on its
  // own, since plain Vite uses the same file without the `fmt` block).
  configFiles: [],
  async format(files, ctx) {
    const pm = await ctx.getPackageManager();
    await packageManagerExecute(pm, ["vp", "fmt", "--write", ...files], ctx.cwd);
  },
};

export const formatters: Record<FormatterName, Formatter> = {
  prettier,
  biome,
  oxfmt,
  deno,
  dprint,
  "vite-plus": vitePlus,
};
