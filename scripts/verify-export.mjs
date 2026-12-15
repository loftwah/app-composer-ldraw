import { withBrowser } from "./browser.mjs";
import { join } from "node:path";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const live = process.argv.includes("--live");
for (const width of [320, 390, 1440])
  await withBrowser(async ({ page, context, temporaryRoot, origin }) => {
    page.setDefaultTimeout(8500);
    await page.setViewportSize({ width, height: 844 });
    const base = live ? "https://ldraw.loftwah.com" : origin;
    await page.goto(base + "/guide/");
    await page.locator("figure img").evaluate((i) => i.decode());
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.getByRole("link", { name: "Open the editor" }).click();
    await page.waitForFunction(() => window.ldraw);

    const rectanglesBefore = await page.evaluate(
      () =>
        window.ldraw
          .readScene()
          .scene.elements.filter((e) => e.type === "rectangle").length,
    );
    await page.keyboard.press("Escape");
    await page.mouse.click(300, 500);
    await page.keyboard.press("r");
    if (width < 500) {
      const session = await context.newCDPSession(page);
      await session.send("Emulation.setTouchEmulationEnabled", {
        enabled: true,
      });
      for (let i = 0; i < 11; i++)
        await session.send("Input.dispatchTouchEvent", {
          type: i === 0 ? "touchStart" : i === 10 ? "touchEnd" : "touchMove",
          touchPoints: i === 10 ? [] : [{ x: 140 + i * 10, y: 583 + i * 6 }],
        });
    } else {
      await page.mouse.move(260, 690);
      await page.mouse.down();
      await page.mouse.move(500, 765, { steps: 8 });
      await page.mouse.up();
    }
    await page.waitForFunction(
      (before) =>
        window.ldraw
          .readScene()
          .scene.elements.filter((e) => e.type === "rectangle").length > before,
      rectanglesBefore,
    );
    await page.keyboard.press("Escape");
    await page.keyboard.press("t");
    await page.mouse.click(width < 500 ? 147 : 280, width < 500 ? 605 : 708);
    const phoneText = page.locator('textarea[data-type="wysiwyg"]');
    await phoneText.pressSequentially("Open studio");
    await phoneText.press("Escape");
    await page.waitForFunction(() =>
      window.ldraw
        .readScene()
        .scene.elements.some((e) => e.text === "Open studio"),
    );
    const read = () =>
      page.evaluate(() =>
        window.ldraw
          .readScene()
          .scene.elements.find((e) => e.text === "Open studio" && !e.isDeleted),
      );
    const human = await read();
    await page.keyboard.press("ArrowRight");
    await page.waitForFunction(
      ({ id, x }) =>
        window.ldraw
          .readScene()
          .scene.elements.some((e) => e.id === id && e.x !== x),
      human,
    );
    const moved = await read();
    assert.notEqual(human.x, moved.x, "selected text moved");
    await page.keyboard.press("Enter");
    await phoneText.press("End");
    await phoneText.pressSequentially(" now");
    await phoneText.press("Escape");
    await page.waitForFunction(
      (id) =>
        window.ldraw
          .readScene()
          .scene.elements.some(
            (e) => e.id === id && e.text === "Open studio now",
          ),
      human.id,
    );
    // A local agent changes geometry without refreshing the native nonce.
    const x = await page.evaluate(async (id) => {
      const { scene, revision } = window.ldraw.readScene();
      const label = scene.elements.find((e) => e.id === id);
      const x = label.x;
      label.x += 80;
      label.version++;
      await window.ldraw.replaceScene(scene, { expectedRevision: revision });
      return x;
    }, human.id);
    const checkX = (x) =>
      page.waitForFunction(
        ({ x, id }) =>
          window.ldraw
            .readScene()
            .scene.elements.some(
              (e) => e.id === id && e.x === x && e.text === "Open studio now",
            ),
        { id: human.id, x },
      );
    await checkX(x + 80);
    await page.keyboard.press(
      process.platform === "darwin" ? "Meta+z" : "Control+z",
    );
    await checkX(x);
    const moreDrawingActions = page.getByRole("button", {
      name: "More",
      exact: true,
    });
    if (width < 500) await moreDrawingActions.click();
    const phoneDownloadEvent = page.waitForEvent("download");
    await page.getByRole("button", { name: "Save editable" }).click();
    const phoneDownload = await phoneDownloadEvent;
    const phoneFile = join(temporaryRoot, "phone.excalidraw");
    await phoneDownload.saveAs(phoneFile);
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "New", exact: true }).click();
    await page.waitForFunction(
      () => window.ldraw.readScene().scene.elements.length === 0,
    );
    page.once("dialog", (dialog) => dialog.accept());
    await page.locator("input[type=file]").setInputFiles(phoneFile);
    await page.waitForFunction(() =>
      window.ldraw
        .readScene()
        .scene.elements.some((e) => e.text === "Open studio now"),
    );
    await page.getByRole("button", { name: "Export SVG", exact: true }).click();
    await page.getByRole("dialog", { name: "SVG export preview" }).waitFor();
    await page.waitForFunction(() => {
      const image = document.querySelector(".preview img");
      return image?.complete && image.naturalWidth > 0;
    });

    const dialog = page.locator("dialog.preview");
    await dialog.getByText("Zoom in").click();
    assert(
      await dialog
        .locator("#export-image")
        .evaluate((el) => el.scrollWidth > el.clientWidth),
    );
    await dialog.getByText("Fit image").click();
    assert(
      await dialog
        .locator("#export-image")
        .evaluate((el) => el.scrollWidth === el.clientWidth),
    );
    assert(await dialog.evaluate((el) => el.scrollWidth === el.clientWidth));
    const save = page.waitForEvent("download");
    await dialog.getByText("Save editable").click();
    const source = JSON.parse(
      await readFile(await (await save).path(), "utf8"),
    );
    assert(source.elements.some((el) => el.text === "Open studio now"));
    const exportImage = page.waitForEvent("download");
    await dialog.getByText("Download SVG").click();
    const svg = await readFile(await (await exportImage).path(), "utf8");
    assert(svg.includes("Open studio now"));
    await dialog.getByLabel("Close export preview").click();
    if (width === 1440) {
      const [x, y] = await page.evaluate(() => {
        const text = window.ldraw
          .readScene()
          .scene.elements.find((el) => el.text === "Open studio now");
        const view = window.ldraw.readViewport();
        const box = document
          .querySelector(".canvas .excalidraw")
          .getBoundingClientRect();
        return [
          box.left + (text.x + text.width / 2 + view.scrollX) * view.zoom,
          box.top + (text.y + text.height / 2 + view.scrollY) * view.zoom,
        ];
      });
      await page.mouse.click(x, y);
      await page.getByText("Font size", { exact: true }).first().waitFor();
    }
    await page.getByRole("button", { name: "Export PNG", exact: true }).click();
    await dialog.getByText(/px · .*bytes/).waitFor();
    const [w, h] = await dialog
      .locator("img")
      .evaluate((img) => [img.naturalWidth, img.naturalHeight]);
    assert((await dialog.textContent()).includes(w + " × " + h + " px"));
    const savePngSource = page.waitForEvent("download");
    await dialog.getByText("Save editable drawing").click();
    const reopened = JSON.parse(
      await readFile(await (await savePngSource).path(), "utf8"),
    );
    assert.deepEqual(
      reopened.elements.map((e) => e.id),
      source.elements.map((e) => e.id),
    );
    if (process.env.CAPTURE_EXAMPLES)
      await dialog.screenshot({
        path: "output/examples-palette/preview-" + width + ".jpg",
      });
    await dialog.getByLabel("Close export preview").click();
    if (live) {
      await page.locator(".composer-return").click();
      await page.waitForURL(
        (url) =>
          [
            "https://composer.loftwah.com/",
            "https://maestro.loftwah.com/",
          ].includes(url.href),
        { waitUntil: "domcontentloaded", timeout: 20000 },
      );
      assert.match(await page.title(), /Maestro|App Composer/);
      console.log(width, "returned to", page.url());
    }
    console.log(
      width,
      "drawing, move, text edit, agent undo, editable reopen, SVG label, zoom, source and PNG size passed",
    );
  });
