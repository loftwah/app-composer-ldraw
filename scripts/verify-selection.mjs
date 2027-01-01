import assert from "node:assert/strict";
import { readFile, mkdir } from "node:fs/promises";
import { withBrowser } from "./browser.mjs";
const live = process.argv.includes("--live");
const folder = "output/selection";
await mkdir(folder, { recursive: true });
for (const width of [1440, 390, 320])
  await withBrowser(async ({ page, context, browserErrors }) => {
    page.setDefaultTimeout(7000);
    await page.setViewportSize({ width, height: 844 });
    if (live) {
      await page.goto("https://ldraw.loftwah.com/");
      await page.waitForFunction(() => window.ldraw);
    }
    const phone = width < 500;
    const button = (name) => page.getByRole("button", { name, exact: true });
    await button("Drawing menu").waitFor({ state: "visible" });
    const options = async () => {
      if (
        phone &&
        (await button("More").getAttribute("aria-expanded")) === "false"
      )
        await button("More").click();
    };
    await options();
    const material = page.getByLabel("Control material", { exact: true });
    const canvasBox = () => page.locator(".canvas").boundingBox();
    const before = await canvasBox();
    await material.selectOption("solid");
    await page.waitForSelector('html[data-material="solid"]');
    assert.deepEqual(await canvasBox(), before);
    await material.selectOption("system");
    await button("Portfolio").click();
    const library = page.locator(".library-dialog[open]");
    await library.waitFor();
    assert(await library.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
    const selectedTab = library.getByRole("tab", { selected: true });
    await selectedTab.focus();
    for (const [key, id] of [["ArrowRight", "architecture"], ["End", "blocks"], ["ArrowRight", "artwork"]]) {
      await page.keyboard.press(key);
      assert.equal(await selectedTab.getAttribute("id"), "library-tab-" + id);
      assert(await selectedTab.evaluate((el) => document.activeElement === el));
    }
    await page.keyboard.press("Escape");
    await library.waitFor({ state: "hidden" });
    if (phone) assert.equal(await button("More").getAttribute("aria-expanded"), "false");
    await options();
    const selection = page.getByLabel("Selection only", { exact: true });
    await selection.check();
    if (width === 390)
      await page
        .getByLabel("Appearance", { exact: true })
        .selectOption("light");
    await button("Export PNG").click();
    await page
      .getByRole("alert")
      .filter({ hasText: "Select something" })
      .waitFor();
    await button("Dismiss message").click();
    if (phone)
      assert.equal(await button("More").getAttribute("aria-expanded"), "false");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(200);
    const target = await page.evaluate(() => {
      const api = window.ldraw;
      const scene = api.readScene().scene;
      const shape = scene.elements.find((e) => e.type === "rectangle");
      const label = scene.elements.find((e) => e.containerId === shape.id);
      const { scrollX, scrollY, zoom } = api.readViewport();
      const box = document.querySelector(".canvas").getBoundingClientRect();
      return {
        x: box.x + (shape.x + shape.width / 2 + scrollX) * zoom,
        y: box.y + (shape.y + shape.height / 2 + scrollY) * zoom,
        shape: shape.id,
        shapeX: shape.x,
        labelX: label.x,
        label: label.id,
        count: scene.elements.length,
      };
    });
    if (phone) {
      const session = await context.newCDPSession(page);
      await session.send("Emulation.setTouchEmulationEnabled", {
        enabled: true,
      });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x: target.x, y: target.y }],
      });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    } else {
      await page.mouse.click(target.x, target.y);
      const atOffset = (dx) =>
        page.waitForFunction(
          ({ shape, label, shapeX, labelX, dx }) => {
            const { elements } = window.ldraw.readScene().scene;
            return (
              elements.find((e) => e.id === shape)?.x === shapeX + dx &&
              elements.find((e) => e.id === label)?.x === labelX + dx
            );
          },
          { ...target, dx },
        );
      const mod = process.platform === "darwin" ? "Meta" : "Control";
      // Native import can rebase a connector. Compare its visible vertices.
      const boundVertices = () =>
        page.evaluate((id) => {
          const { elements } = window.ldraw.readScene().scene;
          return elements
            .filter(
              (e) =>
                e.type === "arrow" &&
                (e.startBinding?.elementId === id ||
                  e.endBinding?.elementId === id),
            )
            .flatMap((e) => e.points.map(([dx, dy]) => [e.x + dx, e.y + dy]));
        }, target.shape);
      const vertices = await boundVertices();
      assert.equal(vertices.length, 2);
      await page.keyboard.press("ArrowRight");
      await atOffset(1);
      await page.keyboard.press(mod + "+z");
      await atOffset(0);
      const restored = await boundVertices();
      assert.equal(restored.length, vertices.length);
      for (const [i, [x, y]] of vertices.entries())
        assert(
          Math.hypot(restored[i][0] - x, restored[i][1] - y) < 1e-7,
          "Undo shifted a bound connector in the new Creator journey",
        );
      await page.keyboard.press(mod + "+Shift+z");
      await atOffset(1);
      await page.keyboard.down("ArrowRight");
      await page.keyboard.down("ArrowRight");
      await page.keyboard.up("ArrowRight");
      await atOffset(3);
      await page.keyboard.press(mod + "+z");
      await atOffset(1);
      await page.keyboard.press(mod + "+z");
      await atOffset(0);
      await page.keyboard.press(mod + "+Shift+z");
      await atOffset(1);
      console.log("Nudge, grouped key repeat, Undo and Redo preserved the bound label");
    }
    await options();
    const snapshot = (name) =>
      page.screenshot({
        path:
          folder +
          "/" +
          (live ? "live" : "local") +
          "-" +
          width +
          "-" +
          name +
          ".png",
      });
    await snapshot("selection");
    const get = async (name) => {
      const [file] = await Promise.all([
        page.waitForEvent("download"),
        button(name).click(),
      ]);
      assert.match(file.suggestedFilename(), /^selection\./);
      return readFile(await file.path());
    };
    if (width === 390) {
      await page.waitForFunction(
        () => document.body.textContent.includes("Offline workspace cached"),
        undefined,
        { timeout: 45000 },
      );
      await context.setOffline(true);
    }
    let native;
    for (const format of ["PNG", "SVG"]) {
      await button("Export " + format).click();
      await page.locator(".selection-count").waitFor();
      await page.locator("#export-image img").evaluate((img) => img.decode());
      assert(
        await page
          .locator(".preview")
          .evaluate((d) => d.scrollWidth <= d.clientWidth),
      );
      await snapshot(format);
      const image = await get("Download " + format);
      if (format === "PNG") {
        assert(image.readUInt32BE(16) > 300 && image.readUInt32BE(16) < 500);
        native = await get("Save editable selection");
        if (width === 1440) {
          const [shortcut] = await Promise.all([
            page.waitForEvent("download"),
            page.keyboard.press(
              process.platform === "darwin" ? "Meta+s" : "Control+s",
            ),
          ]);
          assert.equal(shortcut.suggestedFilename(), "selection.excalidraw");
          assert((await readFile(await shortcut.path())).equals(native));
        }
        const copy = JSON.parse(native);
        assert.deepEqual(
          copy.elements.map((e) => e.id).sort(),
          [target.shape, target.label].sort(),
        );
        assert.equal(
          copy.elements.find((e) => e.id === target.label).containerId,
          target.shape,
        );
        assert.deepEqual(copy.files, {});
      } else {
        assert.match(image.toString(), /Creator/);
        assert.doesNotMatch(image.toString(), /Mini-apps/);
      }
      await button("Close export preview").click();
    }
    assert.equal(
      await page.evaluate(() => window.ldraw.readScene().scene.elements.length),
      target.count,
    );
    page.once("dialog", (dialog) => dialog.accept());
    await page.locator("input[type=file]").setInputFiles({
      name: "selection.excalidraw",
      mimeType: "application/json",
      buffer: native,
    });
    await page.waitForFunction(
      () =>
        window.ldraw.readScene().scene.elements.filter((e) => !e.isDeleted)
          .length === 2,
    );
    assert.deepEqual(
      await page.evaluate(() =>
        window.ldraw
          .readScene()
          .scene.elements.filter((e) => !e.isDeleted)
          .map((e) => e.id)
          .sort(),
      ),
      [target.shape, target.label].sort(),
    );
    assert.deepEqual(browserErrors, []);
    console.log(
      width,
      width === 390 ? "offline" : "online",
      "empty recovery, selected label, PNG, SVG, editable download, unchanged whole scene and native reopen passed",
    );
  });
