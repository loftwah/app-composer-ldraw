/* Optional offline browser replay after pnpm build. Use --live for the released origin. */
import { createHash } from "node:crypto";
import { withBrowser } from "./browser.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateScene } from "../src/scene.mjs";
import { presetCatalog, projects } from "../src/diagrams.mjs";
const live = process.argv.includes("--live");
await withBrowser(async ({ context, origin }) => {
  if (!live) {
    // Keep this cold-start check separate from the installed offline worker.
    const cold = await context.browser().newContext({
      serviceWorkers: "block",
      viewport: { width: 1440, height: 950 },
    });
    try {
      for (const fail of [false, true]) {
        const page = await cold.newPage();
        const request = new Promise((resolve) =>
          page.route("**/brand/launcher.js", resolve),
        );
        await page.goto(origin, { waitUntil: "domcontentloaded" });
        const route = await request;
        const apps = page.locator("[data-open-apps]");
        await apps.waitFor();
        assert(await apps.isDisabled());
        if (fail) {
          await route.abort();
          await page.locator('a[href="https://composer.loftwah.com/apps"]').waitFor();
        } else {
          await route.continue();
          await page.locator("[data-open-apps]:enabled").waitFor();
          await apps.press("Enter");
          await page.locator("#app-navigation[open]").waitFor();
          await page.keyboard.press("Escape");
          await page.waitForFunction(() => document.activeElement?.hasAttribute("data-open-apps"));
        }
        await page.close();
      }
    } finally {
      await cold.close();
    }
    console.log("Cold launcher readiness and catalogue fallback passed.");
  }
  const p = await context.newPage();
  // Exercise the clipboard boundary without replacing the user's clipboard.
  await p.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        async writeText(text) {
          if (window.refuseCopy) throw new Error("Clipboard disabled");
          window.exampleLink = text;
        },
        async write([item]) {
          window.testImage = await item.getType("image/png");
        },
      },
    });
  });
  await p.goto((live ? "https://ldraw.loftwah.com" : origin) + "/#examples");
  await p.waitForFunction(() => window.ldraw);
  await p.locator("dialog.example-gallery article img").nth(5).waitFor();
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
    const more = p.locator(".toolbar-toggle");
    if (await more.isVisible()) await more.click();
    const apps = p.locator("[data-open-apps]");
    await apps.click();
    const menu = p.locator("#app-navigation");
    await menu.waitFor();
    assert(await menu.evaluate(d=>d.scrollWidth<=d.clientWidth && d.getBoundingClientRect().right<=innerWidth+1));
    await menu.locator("img").evaluateAll(nodes=>Promise.all(nodes.map(image=>image.decode())));
    await p.screenshot({path:"output/apps-"+width+".png", animations: "disabled"});
    for (const [name, href] of [
      ["Spin", "https://spin.loftwah.com/"],
      ["Top Nine", "https://composer.loftwah.com/top-nine"],
      ["Media Studio", "https://composer.loftwah.com/media-studio"],
    ]) {
      await menu.locator("input").fill(name);
      assert(await menu.locator('a[href="'+href+'"]').isVisible());
    }
    await p.keyboard.press("Escape");
    await p.waitForFunction(()=>document.activeElement?.hasAttribute("data-open-apps"));
    if (await more.isVisible()) await p.keyboard.press("Escape");
    assert.deepEqual(await read(),initial);
    await button("Examples").click();
    const dialog = p.locator("dialog.example-gallery");
    await dialog.locator("article img").nth(5).waitFor();
    await dialog
      .locator("img")
      .evaluateAll((images) => Promise.all(images.map((i) => i.decode())));
    assert(await dialog.evaluate((d) => d.scrollWidth === d.clientWidth));
    console.log(width, "six offline previews");
    const palette = dialog.getByLabel("Example colours");
    await palette.selectOption("music");
    await palette.selectOption("game");
    await dialog.locator("article img").nth(5).waitFor();
    assert.equal(await dialog.locator("article img").count(), 6);
    assert.equal(await palette.inputValue(), "game");
    if (process.env.CAPTURE_EXAMPLES)
      await p.screenshot({ path: "output/examples-palette/" + width + ".png" });
    await p.locator("#paper-portfolio img").click();
    await p.waitForFunction(() => {
      const paper = document.getElementById("paper-portfolio");
      return document.activeElement === paper && paper.scrollLeft > 0;
    });
    await button("Fit Portfolio map").click();
    await button("Zoom into Portfolio map").click();
    assert(
      await p
        .locator("#paper-portfolio")
        .evaluate((d) => d.scrollWidth > d.clientWidth),
    );
    await button("Fit Portfolio map").click();
    // Download the actual example image while offline. The gallery uses
    // the existing full-size preview, never a screenshot of the canvas.
    const card = dialog.getByRole("article", { name: "Portfolio map" });
    const share = card.getByRole("button", {
      name: "Copy link to Portfolio map",
    });
    await p.evaluate(() => (window.refuseCopy = true));
    await share.click();
    const url = new URL("/#examples/portfolio/game", p.url()).href;
    assert.equal(
      await card.getByLabel("Copy this example link").inputValue(),
      url,
    );
    await p.evaluate(() => (window.refuseCopy = false));
    await share.click();
    assert.equal(await p.evaluate(() => window.exampleLink), url);
    if (width === 390) {
      const recipient = await context.newPage();
      await recipient.goto(url.replace("/portfolio/", "/release/"));
      await recipient.locator("dialog.example-gallery article img").first().waitFor();
      assert.equal(
        await recipient
          .locator("dialog.example-gallery h3")
          .first()
          .textContent(),
        "Music release",
      );
      assert.equal(
        await recipient.getByLabel("Example colours").inputValue(),
        "game",
      );
      await recipient.close();
    }
    const png = card.getByRole("link", { name: "Save PNG of Portfolio map" });
    const image = card.locator("img");
    assert.equal(
      await png.getAttribute("href"),
      await image.getAttribute("src"),
    );
    const [picture] = await Promise.all([
      p.waitForEvent("download"),
      png.click(),
    ]);
    await card.getByRole("button", { name: "Copy image" }).click();
    await card.getByText("PNG copied to clipboard.").waitFor();
    const copied = await p.evaluate(async () =>
      Array.from(
        new Uint8Array(
          await crypto.subtle.digest(
            "SHA-256",
            await window.testImage.arrayBuffer(),
          ),
        ),
      ),
    );
    assert.equal(picture.suggestedFilename(), "ldraw-portfolio.png");
    const bytes = await readFile(await picture.path());
    assert.deepEqual(
      Buffer.from(copied),
      createHash("sha256").update(bytes).digest(),
    );
    assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.deepEqual(
      [bytes.readUInt32BE(16), bytes.readUInt32BE(20)],
      await image.evaluate((i) => [i.naturalWidth, i.naturalHeight]),
    );
    assert(!bytes.includes(Buffer.from("application/vnd.excalidraw")));
    assert.equal(await dialog.locator('a[download$=".png"]').count(), 6);
    console.log(
      width,
      "offline PNG",
      bytes.readUInt32BE(16),
      bytes.readUInt32BE(20),
    );
    await p.waitForTimeout(180);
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
      if (label === "Game loop") {
        game = raw;
        assert(
          scene.elements.some((el) => el.strokeColor === projects.game.stroke),
        );
      }
      console.log(label, scene.elements.length);
    }
    assert.deepEqual(
      (await read()).map((e) => e.id),
      initial.map((e) => e.id),
    );
    await button("Add Game loop to canvas").click();
    await dialog.waitFor({ state: "hidden" });
    const added = await read();
    assert.equal(
      await p.getByLabel("New content", { exact: true }).inputValue(),
      "composer",
    );
    assert(
      added
        .slice(initial.length)
        .some((el) => el.strokeColor === projects.game.stroke),
    );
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
  // Excalidraw owns the selected-object link shortcut. An open launcher
  // must not intercept it on the canvas or alter an existing drawing.
  await p.setViewportSize({ width: 1440, height: 950 });
  const before = await read();
  await p.mouse.click(320, 550);
  await p.keyboard.press("r");
  await p.mouse.move(360, 510);
  await p.mouse.down();
  await p.mouse.move(500, 600, { steps: 8 });
  await p.mouse.up();
  await p.waitForFunction(n=>window.ldraw.readScene().scene.elements.filter(e=>!e.isDeleted).length>n,before.length);
  const drawn=await read();
  await p.keyboard.press(process.platform === "darwin" ? "Meta+k" : "Control+k");
  await p.locator(".excalidraw-hyperlinkContainer-input").waitFor();
  assert(await p.locator("#app-navigation").isHidden());
  await p.keyboard.press("Escape");
  assert.deepEqual(await read(),drawn);
  await p.locator("[data-open-apps]").click();
  await p.locator("#app-navigation").waitFor();
  await p.keyboard.press("Escape");
  await p.locator("#app-navigation").waitFor({state:"hidden"});
  assert.deepEqual(await read(),drawn);
  console.log("Selected-object link shortcut and Apps Escape preserved the drawing.");
});
