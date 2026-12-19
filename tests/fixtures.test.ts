import cp from "node:child_process";
import dns from "node:dns/promises";
import path from "node:path";
import { createFixture } from "fs-fixture";
import { expect, test } from "vitest";
import { detect, format, type FormatterName } from "../src/index.ts";

function canRunDeno() {
  return new Promise<boolean>((resolve) => {
    const proc = cp.spawn("deno", ["--version"]);
    proc.on("error", () => resolve(false));
    proc.on("exit", (code) => resolve(code === 0));
  });
}

function canRunVitePlus() {
  return new Promise<boolean>((resolve) => {
    const proc = cp.spawn("vp", ["--version"]);
    proc.on("error", () => resolve(false));
    proc.on("exit", (code) => resolve(code === 0));
  });
}

const cases: FormatterName[] = ["biome", "deno", "dprint", "oxfmt", "prettier", "vite-plus"];

test.for(cases)("detect and format %s fixture", { timeout: 10000 }, async (name, ctx) => {
  // Optionally skip some tests locally if the formatter isn't properly installed,
  // but always run in CI
  if (!process.env.CI) {
    if (name === "deno" && !(await canRunDeno())) {
      ctx.skip("deno is not installed");
    }
    if (name === "vite-plus" && !(await canRunVitePlus())) {
      ctx.skip("vite-plus is not installed");
    }
  }

  const fixtureTemplateDir = path.join(import.meta.dirname, "fixtures", name);
  await using fixture = await createFixture(fixtureTemplateDir);
  await fixture.writeFile("file.ts", "let x=1;");

  const detectResult = await detect({ cwd: fixture.path });
  expect(detectResult).toBe(name);

  const formatResult = await format(["file.ts"], { cwd: fixture.path, formatter: name });
  expect(formatResult).toBe(true);
  expect(await fixture.readFile("file.ts", "utf-8")).toMatchSnapshot();

  // Formatting a missing file should be fine
  const formatMissingResult = await format(["missing.ts"], { cwd: fixture.path, formatter: name });
  expect(formatMissingResult).toBe(true);
});
