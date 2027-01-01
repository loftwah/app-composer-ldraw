import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, cpSync, mkdtempSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

test("strict checks reach the implementations behind the scene declarations and first paint", (t) => {
  const compiler = resolve("node_modules/typescript/bin/tsc");
  const cwd = mkdtempSync(resolve("node_modules/.runtime-probe-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const scripts = [
    "public/asset-path.js",
    "public/theme-init.js",
    "src/composer-maps.mjs",
    "src/compositions.mjs",
    "src/primitives.mjs",
    "src/architecture.mjs",
    "src/library.mjs",
    "src/portfolio.mjs",
    "src/scene.mjs",
  ];
  for (const file of [
    "tsconfig.json",
    "tsconfig.runtime.json",
    "scripts/excalidraw-assets.d.ts",
    "src/portfolio.d.mts",
    "src/library.d.mts",
    "src/scene.d.mts",
    ...scripts,
  ]) {
    cpSync(file, join(cwd, file));
  }
  for (const file of scripts) {
    appendFileSync(
      join(cwd, file),
      '\n{\n/** @type {number} */\nconst typeProbe = "wrong";\nconst implicit = value => value;\n}\n',
    );
  }
  const result = spawnSync(
    process.execPath,
    [compiler, "-p", "tsconfig.runtime.json", "--pretty", "false"],
    { cwd, encoding: "utf8" },
  );
  assert.notEqual(result.status, 0);
  const diagnostics = result.stdout.replaceAll("\\", "/").split("\n");
  for (const file of scripts) {
    for (const code of ["TS2322", "TS7006"]) {
      assert(
        diagnostics.some(
          (line) => line.startsWith(file + "(") && line.includes(code),
        ),
        file + " missed " + code,
      );
    }
  }
});
