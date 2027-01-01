import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { captureNudge } from "../scripts/nudge-history.mjs";

for (const mode of ["dev", "prod"]) {
  test(`capture one native arrow gesture on release in ${mode}`, async () => {
    const source = await readFile(
      `node_modules/@excalidraw/excalidraw/dist/${mode}/index.js`,
      "utf8",
    );
    const patched = captureNudge(source);
    const calls = (text) =>
      text.split("this.store.shouldCaptureIncrement()").length;
    assert.equal(calls(patched), calls(source) + 1);
    assert.throws(() => captureNudge(patched), /Review Excalidraw/);
    assert.throws(() => captureNudge(source + source), /Review Excalidraw/);
  });
}
