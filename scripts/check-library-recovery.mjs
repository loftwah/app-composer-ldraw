import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { withBrowser } from "./browser.mjs";
import { portfolioArtwork } from "../src/portfolio.mjs";

const asset = portfolioArtwork.find((item) => item.id === "bubbles-fizz");
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
await withBrowser(async ({ page, context }) => {
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  const before = await page.evaluate(() => window.ldraw.readScene());
  await page.evaluate(async (file) => {
    const keys = await caches.keys();
    const cache = await caches.open(keys.find((k) => k.startsWith("ldraw-")));
    await cache.put(
      file,
      await fetch("/portfolio/composer-building-hero.webp"),
    );
  }, asset.file);
  await context.setOffline(true);
  await page.getByRole("button", { name: "Portfolio", exact: true }).click();
  const library = page.locator(".library-dialog");
  await library.locator(".library-search input").fill(asset.title);
  await library
    .locator(".asset-card")
    .filter({ hasText: asset.title })
    .locator(".asset-select")
    .click();
  const insert = library.getByRole("button", {
    name: "Insert artwork",
    exact: true,
  });
  await insert.click();
  await library.locator(".library-error").waitFor();
  assert.deepEqual(await page.evaluate(() => window.ldraw.readScene()), before);
  await context.setOffline(false);
  await insert.click();
  await library.waitFor({ state: "hidden" });
  const data = await page.evaluate((id) => {
    const { scene } = window.ldraw.readScene();
    const element = scene.elements.find(
      (e) => e.customData?.ldrawArtworkId === id,
    );
    return scene.files[element.fileId].dataURL.split(",")[1];
  }, asset.id);
  assert.equal(digest(Buffer.from(data, "base64")), asset.derivativeSha);
  await context.setOffline(true);
  const svg = await page.evaluate(async () =>
    (await window.ldraw.exportBlob("svg")).text(),
  );
  assert.match(svg, /data:font\/woff2;base64/);
  assert.doesNotMatch(svg, /@font-face[^}]*url\(https?:/);
  const restored = await page.evaluate(
    async (file) =>
      Array.from(new Uint8Array(await (await fetch(file)).arrayBuffer())),
    asset.file,
  );
  assert.equal(digest(Buffer.from(restored)), asset.derivativeSha);
  console.log(
    "Offline refusal preserved the scene. The repaired insertion and cached copy match the catalogue.",
  );
});
