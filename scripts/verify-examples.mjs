/* Optional offline browser replay after pnpm build. Use --live for the released origin. */
import { withBrowser } from "./browser.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateScene } from "../src/scene.mjs";
import { presetCatalog } from "../src/diagrams.mjs";
const live = process.argv.includes("--live");
await withBrowser(async ({ context, origin }) => {
  const p = await context.newPage();
  await p.goto((live ? "https://ldraw.loftwah.com" : origin) + "/#examples");
  await p.waitForFunction(() => window.ldraw);
  await p.locator("dialog.example-gallery img").nth(5).waitFor();
  await p.getByRole("button", { name: "Close", exact: true }).click();
  await p.waitForFunction(() => location.hash === "");
  console.log("Direct examples launch and return passed.");
  p.setDefaultTimeout(9000);
  p.on("dialog", (d) => d.accept());
  p.on("pageerror", (err) => console.error(err.message));
  await p.waitForFunction(() => navigator.serviceWorker.controller, null, {
    timeout: 60000,
  });
  const button = (name) => p.getByRole("button", { name, exact: true });
  const read = () =>
    p.evaluate(() =>
      window.ldraw.readScene().scene.elements.filter((e) => !e.isDeleted),
    );
  const text = (els) => els.filter((e) => e.type === "text").map((e) => e.text);
  await context.setOffline(true);
  for (const width of [1440, 390, 320]) {
    const initial = await read();
    await p.setViewportSize({ width, height: width > 1000 ? 950 : 844 });
    await button("Examples").click();
    const dialog = p.locator("dialog.example-gallery");
    await dialog.locator("img").nth(5).waitFor();
    await dialog
      .locator("img")
      .evaluateAll((images) => Promise.all(images.map((i) => i.decode())));
    assert(await dialog.evaluate((d) => d.scrollWidth === d.clientWidth));
    console.log(width, "six offline previews");
    await button("Zoom into Portfolio map").click();
    assert(
      await p
        .locator("#paper-portfolio")
        .evaluate((d) => d.scrollWidth > d.clientWidth),
    );
    await button("Fit Portfolio map").click();
    let game;
    for (const { label } of Object.values(presetCatalog)) {
      const [d] = await Promise.all([
        p.waitForEvent("download"),
        p.getByRole("link", { name: "Save editable " + label }).click(),
      ]);
      const raw = await readFile(await d.path());
      // Space successive user downloads below the browser’s burst limit.
      await p.waitForTimeout(180);
      const scene = validateScene(raw.toString());
      assert(text(scene.elements).length > 2);
      assert.deepEqual(scene.files, {});
      assert(
        scene.elements.every(
          (e) => !initial.some((previous) => previous.id === e.id),
        ),
      );
      if (label === "Game loop") game = raw;
      console.log(label, scene.elements.length);
    }
    assert.deepEqual(
      (await read()).map((e) => e.id),
      initial.map((e) => e.id),
    );
    await button("Add Game loop to canvas").click();
    await dialog.waitFor({ state: "hidden" });
    const added = await read();
    const ids = added.map((e) => e.id);
    assert.equal(new Set(ids).size, added.length);
    assert.deepEqual(
      ids.slice(0, initial.length),
      initial.map((e) => e.id),
    );
    assert.deepEqual(
      text(added.slice(initial.length)),
      text(JSON.parse(game).elements),
    );
    await p.waitForFunction(() =>
      document.activeElement.matches(".canvas .excalidraw"),
    );
    await p.keyboard.press(
      process.platform === "darwin" ? "Meta+z" : "Control+z",
    );
    await p.waitForFunction(
      (n) =>
        window.ldraw.readScene().scene.elements.filter((e) => !e.isDeleted)
          .length === n,
      initial.length,
    );
    console.log(width, "add beside existing and undo");
    await p.locator("input[type=file]").setInputFiles({
      name: "game.excalidraw",
      mimeType: "application/json",
      buffer: game,
    });
    await p.waitForFunction(
      (id) => window.ldraw.readScene().scene.elements.some((e) => e.id === id),
      JSON.parse(game).elements[0].id,
    );
    assert.deepEqual(text(await read()), text(JSON.parse(game).elements));
    console.log(width, "download reopened");
    await button("Examples").click();
    await p.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
  }
});
