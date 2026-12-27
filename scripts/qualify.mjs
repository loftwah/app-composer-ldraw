import { draftInputs } from "../src/draft-inputs.ts";
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { withBrowser, sceneAndExports } from "./browser.mjs";

async function clearOwnedHttpCache(page, context) {
  const workerCaches = await page.evaluate(() => caches.keys());
  assert.ok(workerCaches.length, "The offline workspace must be cached first.");
  const protocol = await context.newCDPSession(page);
  try {
    await protocol.send("Network.clearBrowserCache");
  } finally {
    await protocol.detach();
  }
  assert.deepEqual(
    await page.evaluate(() => caches.keys()),
    workerCaches,
    "Browser HTTP cache clearing must retain service-worker CacheStorage.",
  );
}

await mkdir("output", { recursive: true });
const source = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
const build = JSON.parse(await readFile("dist/build.json", "utf8"));
assert.equal(
  build.source,
  source,
  "Build source must match qualification source.",
);
assert.equal(
  build.sourceTree,
  execFileSync("git", ["rev-parse", "HEAD^{tree}"], {
    encoding: "utf8",
  }).trim(),
);
assert.equal(
  build.workingTreeClean,
  true,
  "Qualification requires a clean source build.",
);
assert.equal(
  execFileSync("git", ["status", "--porcelain"], { encoding: "utf8" }).trim(),
  "",
  "Qualification source must be clean.",
);
const checks = [];
const startupGeometry = [];
await withBrowser(
  async ({
    page,
    context,
    origin,
    temporaryRoot,
    browserErrors,
    externalRequests,
  }) => {
    assert.equal(
      await page.evaluate(() => document.documentElement.dataset.theme),
      "dark",
      "A fresh visitor gets the dark editor before choosing an appearance.",
    );
    await page.locator(".excalidraw.theme--dark").waitFor();
    const initial = await page.evaluate(() => window.ldraw.readScene());
    // Exercise the built library's actual local format, including any
    // additional settings introduced by a future Excalidraw upgrade.
    const { elements, appState, files } = initial.scene;
    const matches = draftInputs(elements, appState, files);
    assert.ok(matches(elements, appState, files));
    for (const key of Object.keys(appState)) {
      assert.equal(
        matches(elements, { ...appState, [key]: undefined }, files),
        false,
        `The draft guard must track exported setting ${key}`,
      );
    }
    await page.evaluate(() =>
      document.fonts.load("32px Excalifont", "Creator journey ·"),
    );
    assert.ok(
      initial.scene.elements.length > 8,
      "Real editable starting diagram is present.",
    );
    await page
      .getByLabel("New content", { exact: false })
      .selectOption("music");
    const recoloured = await page.evaluate(() => window.ldraw.readScene());
    assert.deepEqual(
      recoloured.scene.elements,
      initial.scene.elements,
      "Project choice must not recolour existing content.",
    );
    await page.getByRole("button", { name: "Insert example" }).click();
    await page.waitForFunction(
      () =>
        window.ldraw
          .readScene()
          .scene.elements.filter(
            (element) => element.text === "Creator journey",
          ).length === 2,
    );
    const appended = await page.evaluate(() => window.ldraw.readScene());
    for (const text of [
      "Creator journey",
      "One owner · independent apps · shared discovery",
    ]) {
      const cold = initial.scene.elements.find(
        (element) => element.text === text,
      );
      const later = appended.scene.elements.find(
        (element) => element.text === text && element.id !== cold.id,
      );
      assert.equal(cold.fontFamily, later.fontFamily);
      assert.equal(cold.fontSize, later.fontSize);
      assert.ok(
        Math.abs(cold.width - later.width) < 0.01,
        "Cold startup text must have the same native font geometry as insertion after font load.",
      );
      startupGeometry.push({
        text,
        initialWidth: cold.width,
        loadedWidth: later.width,
      });
    }
    checks.push(
      "cold initial preset title/subtitle geometry matches native insertion after Excalifont loads",
    );
    for (const element of initial.scene.elements)
      assert.ok(appended.scene.elements.some((e) => e.id === element.id));
    checks.push(
      "native editable examples append; colour choice preserves existing elements",
    );

    // Human keyboard/text journey through the native drawing engine, not the API.
    await page.mouse.click(900, 760);
    await page.keyboard.press("t");
    await page.mouse.click(900, 760);
    const desktopText = page.locator('textarea[data-type="wysiwyg"]');
    await desktopText.pressSequentially("Human note stays editable");
    await desktopText.press("Escape");
    await page.waitForFunction(() =>
      window.ldraw
        .readScene()
        .scene.elements.some((e) => e.text === "Human note stays editable"),
    );
    const human = await page.evaluate(() => window.ldraw.readScene());
    const modifier = process.platform === "darwin" ? "Meta" : "Control";
    const humanElement = human.scene.elements.find(
      (e) => e.text === "Human note stays editable",
    );
    await page.keyboard.press(`${modifier}+z`);
    await page.waitForFunction(
      () =>
        !window.ldraw
          .readScene()
          .scene.elements.some(
            (e) => !e.isDeleted && e.text === "Human note stays editable",
          ),
    );
    await page.keyboard.press(`${modifier}+Shift+z`);
    await page.waitForFunction(
      (id) =>
        window.ldraw
          .readScene()
          .scene.elements.some((e) => !e.isDeleted && e.id === id),
      humanElement.id,
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    assert.equal(
      await page.evaluate(
        () => matchMedia("(prefers-reduced-motion: reduce)").matches,
      ),
      true,
    );
    await page.screenshot({ path: "output/desktop-dark-reduced-motion.png" });
    await page.getByLabel("Appearance").selectOption("light");
    await page.locator(".excalidraw:not(.theme--dark)").first().waitFor();
    assert.equal(
      await page.evaluate(() => document.documentElement.dataset.theme),
      "light",
    );
    await page.getByLabel("Appearance").selectOption("system");
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.waitForFunction(
      () => document.documentElement.dataset.theme === "light",
    );
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.waitForFunction(
      () => document.documentElement.dataset.theme === "dark",
    );
    await page.locator(".excalidraw.theme--dark").waitFor();
    await page.getByLabel("Appearance").selectOption("dark");
    checks.push(
      "native keyboard undo/redo preserves text ID; dark is the fresh default, light and system follow real preference changes, and reduced motion is respected",
    );
    const stale = await page.evaluate(async (old) => {
      try {
        await window.ldraw.replaceScene(old.scene, {
          expectedRevision: old.revision,
        });
        return false;
      } catch (error) {
        return /changed/.test(error.message);
      }
    }, initial);
    assert.equal(stale, true, "Stale agent update must be rejected.");
    checks.push("native human text entry and stale agent revision rejection");

    const pixel =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=";
    const fixture = structuredClone(human.scene);
    const base = fixture.elements.find((e) => e.type === "rectangle");
    fixture.elements.push({
      ...base,
      id: "qualification-image",
      type: "image",
      x: 30,
      y: 30,
      width: 50,
      height: 50,
      fileId: "qualification-pixel",
      status: "saved",
      scale: [1, 1],
      crop: null,
      boundElements: null,
      version: 1,
      versionNonce: 1,
    });
    fixture.files["qualification-pixel"] = {
      id: "qualification-pixel",
      dataURL: pixel,
      mimeType: "image/png",
      created: 1,
    };
    await writeFile(
      join(temporaryRoot, "roundtrip.excalidraw"),
      JSON.stringify(fixture),
    );
    page.once("dialog", (dialog) => dialog.accept());
    await page
      .locator("input[type=file]")
      .setInputFiles(join(temporaryRoot, "roundtrip.excalidraw"));
    await page.waitForFunction(() =>
      window.ldraw
        .readScene()
        .scene.elements.some((e) => e.id === "qualification-image"),
    );
    const downloadEvent = page.waitForEvent("download");
    await page.getByRole("button", { name: "Save editable" }).click();
    const download = await downloadEvent;
    const saved = JSON.parse(await readFile(await download.path(), "utf8"));
    for (const element of fixture.elements)
      assert.ok(
        saved.elements.some((e) => e.id === element.id),
        `Lost imported ID ${element.id}`,
      );
    assert.equal(saved.files["qualification-pixel"].dataURL, pixel);
    const restoredHuman = saved.elements.find(
      (element) => element.id === humanElement.id,
    );
    for (const key of [
      "x",
      "y",
      "width",
      "height",
      "fontSize",
      "fontFamily",
      "text",
    ])
      assert.deepEqual(
        restoredHuman[key],
        humanElement[key],
        "Imported human text geometry and identity must remain intact.",
      );
    assert.ok(
      saved.elements.some((e) => e.text === "Human note stays editable"),
    );
    checks.push(
      "native file-open/download roundtrip preserves element IDs, image bytes and human text",
    );
    const result = await sceneAndExports(page);
    assert.equal(
      Buffer.from(result.png, "base64").subarray(0, 8).toString("hex"),
      "89504e470d0a1a0a",
    );
    const svg = Buffer.from(result.svg, "base64").toString();
    assert.match(svg, /<svg/);
    assert.match(svg, /data:image\/png;base64/);
    assert.match(svg, /Human note stays editable/);
    assert.match(svg, /@font-face/);
    assert.match(svg, /data:font\/woff2;base64/);
    assert.ok(!svg.includes("esm.sh"));
    await writeFile(
      "output/qualification.excalidraw",
      JSON.stringify(result.scene, null, 2),
    );
    await writeFile(
      "output/qualification.png",
      Buffer.from(result.png, "base64"),
    );
    await writeFile("output/qualification.svg", svg);
    await page.getByRole("button", { name: "Export PNG", exact: true }).click();
    await page.getByRole("dialog", { name: "PNG export preview" }).waitFor();
    await page.waitForFunction(() => {
      const image = document.querySelector(".preview img");
      return image?.complete && image.naturalWidth > 0;
    });
    await page.screenshot({ path: "output/desktop-export.png" });
    // An agent can keep editing the canvas while a human reviews the earlier export.
    const frozen = await page.evaluate(async () => {
      const { scene, revision } = window.ldraw.readScene();
      const shape = scene.elements.find(e => e.type === "rectangle");
      const before = { id: shape.id, x: shape.x };
      shape.x += 50;
      await window.ldraw.replaceScene(scene, { expectedRevision: revision });
      return before;
    });
    const sourceReady = page.waitForEvent("download");
    await page.getByRole("button", { name: "Save editable drawing" }).click();
    const source = JSON.parse(await readFile(await (await sourceReady).path(), "utf8"));
    assert.equal(source.elements.find(e => e.id === frozen.id).x, frozen.x);
    assert.equal(await page.evaluate(id =>
      window.ldraw.readScene().scene.elements.find(e => e.id === id).x, frozen.id), frozen.x + 50);
    checks.push("editable preview retains original geometry across an agent edit");
    await page.getByRole("button", { name: "Close export preview" }).click();
    checks.push(
      "same-renderer PNG signature, SVG embedded image/fonts/text and actual export preview",
    );

    await page.waitForFunction(
      () =>
        document.querySelector("[role=status]")?.textContent ===
        "Saved on this browser",
    );
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForFunction(() =>
      window.ldraw
        ?.readScene()
        .scene.elements.some((e) => e.text === "Human note stays editable"),
    );
    await page.waitForFunction(
      () => document.body.textContent.includes("Offline workspace cached"),
      undefined,
      { timeout: 90000 },
    );
    await clearOwnedHttpCache(page, context);
    await context.setOffline(true);
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForFunction(() =>
      window.ldraw
        ?.readScene()
        .scene.elements.some((e) => e.id === "qualification-image"),
    );
    const offlineExports = await sceneAndExports(page);
    assert.equal(
      offlineExports.scene.files["qualification-pixel"].dataURL,
      pixel,
    );
    checks.push(
      "autosave browser reload, offline relaunch and offline current-scene PNG/SVG export after required assets loaded",
    );
    await page.screenshot({ path: "output/desktop-offline.png" });
    await context.setOffline(false);

    // A second tab must not silently overwrite the first tab's newer draft.
    const second = await context.newPage();
    await second.goto(origin, { waitUntil: "networkidle" });
    await second.waitForFunction(() => Boolean(window.ldraw));
    await page.getByRole("button", { name: "Insert example" }).click();
    await page.waitForFunction(
      () =>
        document.querySelector("[role=status]")?.textContent ===
        "Saved on this browser",
    );
    await second.getByRole("button", { name: "Insert example" }).click();
    await second
      .getByRole("alert")
      .filter({ hasText: "Another tab saved a newer drawing" })
      .waitFor();
    await second.close();
    checks.push("actual IndexedDB concurrent-tab stale save refused");

    const beforeEmptyExport = await page.evaluate(() =>
      window.ldraw.readScene(),
    );
    await page.evaluate(async () => {
      const current = window.ldraw.readScene();
      await window.ldraw.replaceScene(
        { ...current.scene, elements: [] },
        { expectedRevision: current.revision },
      );
    });
    await page.getByRole("button", { name: "Export PNG", exact: true }).click();
    await page
      .getByRole("alert")
      .filter({ hasText: "Add something to the drawing" })
      .waitFor();
    assert.equal(
      (await page.evaluate(() => window.ldraw.readScene())).scene.elements
        .length,
      0,
    );
    await page.evaluate(async (prior) => {
      const current = window.ldraw.readScene();
      await window.ldraw.replaceScene(prior, {
        expectedRevision: current.revision,
      });
    }, beforeEmptyExport.scene);
    await page.getByRole("button", { name: "Dismiss message" }).click();
    checks.push(
      "empty export fails visibly without losing the editable scene; prior drawing restores through the validated revision API",
    );
    // Excalidraw's supported restore normalizes native bindings/line geometry.
    // Isolate the invalid-import assertion from that preceding valid restore.
    const beforeBadImport = await page.evaluate(() => window.ldraw.readScene());
    await writeFile(
      join(temporaryRoot, "invalid.excalidraw"),
      JSON.stringify({
        type: "excalidraw",
        version: 2,
        elements: [{ id: "bad", type: "embeddable" }],
      }),
    );
    await page
      .locator("input[type=file]")
      .setInputFiles(join(temporaryRoot, "invalid.excalidraw"));
    await page.getByRole("alert").waitFor();
    assert.deepEqual(
      (await page.evaluate(() => window.ldraw.readScene())).scene.elements,
      beforeBadImport.scene.elements,
    );
    await page.getByRole("button", { name: "Dismiss message" }).click();
    checks.push(
      "malformed native import rejected without modifying the current drawing",
    );

    await page.setViewportSize({ width: 390, height: 844 });
    const rectanglesBefore = await page.evaluate(
      () =>
        window.ldraw
          .readScene()
          .scene.elements.filter((e) => e.type === "rectangle").length,
    );
    await page.keyboard.press("Escape");
    await page.mouse.click(300, 500);
    await page.keyboard.press("r");
    await page.mouse.move(260, 500);
    await page.mouse.down();
    await page.mouse.move(360, 580, { steps: 8 });
    await page.mouse.up();
    await page.waitForFunction(
      (before) =>
        window.ldraw
          .readScene()
          .scene.elements.filter((e) => e.type === "rectangle").length > before,
      rectanglesBefore,
    );
    await page.keyboard.press("Escape");
    await page.keyboard.press("t");
    await page.mouse.click(260, 630);
    const phoneText = page.locator('textarea[data-type="wysiwyg"]');
    await phoneText.pressSequentially("Phone viewport edit");
    await phoneText.press("Escape");
    await page.waitForFunction(() =>
      window.ldraw
        .readScene()
        .scene.elements.some((e) => e.text === "Phone viewport edit"),
    );
    const moreDrawingActions = page.getByRole("button", { name: "More", exact: true });
    await moreDrawingActions.click();
    const phoneDownloadEvent = page.waitForEvent("download");
    await page.getByRole("button", { name: "Save editable" }).click();
    const phoneDownload = await phoneDownloadEvent;
    const phoneFile = join(temporaryRoot, "phone.excalidraw");
    await phoneDownload.saveAs(phoneFile);
    page.once("dialog", (dialog) => dialog.accept());
    await page.locator("input[type=file]").setInputFiles(phoneFile);
    await page.waitForFunction(() =>
      window.ldraw
        .readScene()
        .scene.elements.some((e) => e.text === "Phone viewport edit"),
    );
    await page.getByRole("button", { name: "Export SVG", exact: true }).click();
    await page.getByRole("dialog", { name: "SVG export preview" }).waitFor();
    await page.waitForFunction(() => {
      const image = document.querySelector(".preview img");
      return image?.complete && image.naturalWidth > 0;
    });
    await page.screenshot({ path: "output/phone-edit-import-export.png" });
    await page.getByRole("button", { name: "Close export preview" }).click();
    // Hit the exposed canvas even when the phone menu grows or wraps.
    const menuBounds = await page.locator("#toolbar-commands").boundingBox();
    const editorBounds = await page.locator(".canvas").boundingBox();
    const exposedTop = menuBounds.y + menuBounds.height;
    const exposedBottom = editorBounds.y + editorBounds.height;
    assert.ok(exposedBottom - exposedTop > 44, "Keep a reachable canvas under More");
    await page.mouse.click(
      editorBounds.x + editorBounds.width / 2,
      (exposedTop + exposedBottom) / 2,
    );
    assert.equal(await moreDrawingActions.getAttribute("aria-expanded"), "false");
    await moreDrawingActions.click();
    assert.equal(await moreDrawingActions.getAttribute("aria-expanded"), "true");
    await page.getByLabel("Appearance").selectOption("light");
    await page.locator(".excalidraw:not(.theme--dark)").first().waitFor();
    await page.evaluate(() => {
      const toolbar = document.querySelector(".toolbar");
      if (toolbar) toolbar.scrollLeft = 0;
    });
    await page.screenshot({ path: "output/phone-light-reduced-motion.png" });
    await page.getByLabel("Appearance").selectOption("dark");
    await page.locator(".excalidraw.theme--dark").waitFor();
    await page.evaluate(() => {
      const toolbar = document.querySelector(".toolbar");
      if (toolbar) toolbar.scrollLeft = 0;
    });
    await page.screenshot({ path: "output/phone-dark-reduced-motion.png" });
    assert.ok(
      await page
        .locator(".canvas")
        .evaluate((element) => element.getBoundingClientRect().height > 400),
    );
    assert.ok(
      await page
        .locator(".toolbar")
        .evaluate((element) => element.getBoundingClientRect().height < 90),
      "The phone toolbar stays one compact, horizontally scrollable row.",
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1,
      ),
      "The compact toolbar must not create page-level horizontal overflow.",
    );
    checks.push(
      "390px browser rectangle drawing, text editing, native file roundtrip and SVG preview; compact scrollable toolbar keeps a usable canvas; physical touch remains unverified",
    );

    await page.waitForFunction(
      () =>
        document.querySelector("[role=status]")?.textContent ===
        "Saved on this browser",
    );
    const quota = await context.newPage();
    await quota.goto(origin, { waitUntil: "networkidle" });
    await quota.waitForFunction(() => Boolean(window.ldraw));
    await quota.evaluate(() => {
      IDBObjectStore.prototype.put = function () {
        throw new DOMException(
          "Storage quota exceeded. Download an editable copy.",
          "QuotaExceededError",
        );
      };
    });
    await quota.getByRole("button", { name: "Insert example" }).click();
    await quota
      .getByRole("alert")
      .filter({ hasText: "Storage quota exceeded" })
      .waitFor();
    const quotaDownloadEvent = quota.waitForEvent("download");
    await quota.getByRole("button", { name: "Save editable" }).click();
    const quotaDownload = await quotaDownloadEvent;
    assert.ok(
      JSON.parse(await readFile(await quotaDownload.path(), "utf8")).elements
        .length > 0,
    );
    await quota.close();
    checks.push(
      "injected browser quota failure keeps a downloadable native drawing",
    );

    await page.evaluate(async () => {
      await new Promise((resolve, reject) => {
        const request = indexedDB.open("ldraw-local-v1", 1);
        request.onsuccess = () => {
          const database = request.result;
          const transaction = database.transaction("drafts", "readwrite");
          const store = transaction.objectStore("drafts");
          const read = store.get("current");
          read.onsuccess = () => {
            const record = read.result;
            record.previous = structuredClone(record.scene);
            record.scene = {};
            store.put(record, "current");
          };
          transaction.oncomplete = () => {
            database.close();
            resolve();
          };
          transaction.onerror = () => reject(transaction.error);
        };
        request.onerror = () => reject(request.error);
      });
    });
    await page.reload({ waitUntil: "networkidle" });
    await page
      .getByRole("alert")
      .filter({ hasText: "previous save was recovered" })
      .waitFor();
    await page.waitForFunction(() =>
      window.ldraw
        ?.readScene()
        .scene.elements.some((e) => e.text === "Phone viewport edit"),
    );
    await page.waitForFunction(
      () =>
        document.querySelector("[role=status]")?.textContent ===
        "Saved on this browser",
    );
    await clearOwnedHttpCache(page, context);
    await context.setOffline(true);
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForFunction(() =>
      window.ldraw
        ?.readScene()
        .scene.elements.some((e) => e.text === "Phone viewport edit"),
    );
    const phoneOffline = await sceneAndExports(page);
    assert.ok(phoneOffline.png && phoneOffline.svg);
    await context.setOffline(false);
    checks.push(
      "actual corrupted latest draft recovers previous snapshot; 390px offline relaunch/current-scene exports work after required assets loaded",
    );

    const beforeLibrary = await page.evaluate(
      () => window.ldraw.readScene().scene.elements.length,
    );
    await page.getByRole("button", { name: "Portfolio", exact: true }).click();
    const library = page.getByRole("dialog", {
      name: "LDraw portfolio library",
    });
    await library.waitFor();
    await library.getByRole("tab", { name: /Blocks/ }).click();
    for (const name of ["App Composer", "LDraw", "Paperwork", "Linkarooie"])
      await library
        .locator(".block-card")
        .filter({ hasText: name })
        .first()
        .waitFor();
    await library
      .locator(".block-card")
      .filter({ hasText: "App Composer" })
      .first()
      .locator(".asset-select")
      .click();
    await library
      .getByRole("button", { name: "Insert block", exact: true })
      .click();
    await page.waitForFunction(
      (before) => window.ldraw.readScene().scene.elements.length > before,
      beforeLibrary,
    );
    assert.equal(
      await page
        .getByRole("dialog", { name: "LDraw portfolio library" })
        .count(),
      0,
      "Inserting a block closes the library dialog.",
    );
    await page.getByRole("button", { name: "Portfolio", exact: true }).click();
    const artworkLibrary = page.getByRole("dialog", {
      name: "LDraw portfolio library",
    });
    await artworkLibrary.getByRole("tab", { name: /Artwork/ }).click();
    const beforeArtwork = await page.evaluate(
      () => window.ldraw.readScene().scene.elements.length,
    );
    await artworkLibrary
      .locator(".asset-card")
      .filter({ hasText: "Bubbles Coin-Op icon" })
      .locator(".asset-select")
      .click();
    await artworkLibrary
      .getByRole("button", { name: "Insert artwork", exact: true })
      .click();
    await page.waitForFunction(
      (before) => {
        const scene = window.ldraw.readScene().scene;
        return (
          scene.elements.length > before &&
          scene.elements.some((element) => element.type === "image") &&
          Object.keys(scene.files ?? {}).length > 0
        );
      },
      beforeArtwork,
    );
    checks.push(
      "fresh dark default; portfolio block and real image-backed artwork both insert, with embedded file bytes",
    );
    const waitForSave = () =>
      page.waitForFunction(
        () =>
          document.querySelector("[role=status]")?.textContent ===
          "Saved on this browser",
      );
    await waitForSave();
    const prior = await page.evaluate(() => window.ldraw.readScene());
    // Do not call readScene between the shortcut and reload. Its explicit
    // capture would mask an onChange that missed this settings-only edit.
    await page.locator(".excalidraw__canvas.interactive").click();
    await page.keyboard.press("ControlOrMeta+Quote");
    await waitForSave();
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForFunction(() => window.ldraw);
    const restored = await page.evaluate(() => window.ldraw.readScene());
    assert.equal(
      restored.scene.appState.gridModeEnabled,
      !prior.scene.appState.gridModeEnabled,
    );
    // A local caller can supply a changed element with both version fields
    // untouched. The supported replacement API must persist its new content.
    const target = restored.scene.elements.find(
      (item) => item.type === "rectangle",
    );
    assert.ok(target);
    target.strokeColor =
      target.strokeColor === "#123456" ? "#654321" : "#123456";
    const updated = await page.evaluate(
      ({ scene, revision }) =>
        window.ldraw.replaceScene(scene, { expectedRevision: revision }),
      restored,
    );
    assert.notEqual(updated.revision, restored.revision);
    await waitForSave();
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForFunction(() => window.ldraw);
    const savedEdit = await page.evaluate(() => window.ldraw.readScene());
    assert.equal(
      savedEdit.scene.elements.find((item) => item.id === target.id)
        ?.strokeColor,
      target.strokeColor,
    );
    checks.push(
      "native exported settings invalidate the draft guard, grid toggle and same-version replacement persist across reload",
    );
    // Hold two completion notifications while still allowing real IDB writes.
    // The first write must not announce success for the second edit.
    await page.locator(".excalidraw__canvas.interactive").click();
    await page.evaluate(() => {
      const proto = IDBTransaction.prototype;
      const completion = Object.getOwnPropertyDescriptor(proto, "oncomplete");
      window.draftCompletions = [];
      Object.defineProperty(proto, "oncomplete", {
        ...completion,
        set(callback) {
          if (
            this.mode !== "readwrite" ||
            !this.objectStoreNames.contains("drafts")
          )
            return completion.set.call(this, callback);
          completion.set.call(this, (event) => {
            window.draftCompletions.push(() => callback.call(this, event));
          });
        },
      });
    });
    const waitForCompletion = () =>
      page.waitForFunction(() => window.draftCompletions.length > 0);
    const release = () =>
      page.evaluate(() => window.draftCompletions.shift()());
    await page.keyboard.press("ControlOrMeta+Quote");
    await waitForCompletion();
    await page.keyboard.press("ControlOrMeta+Quote");
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    await release();
    await waitForCompletion();
    assert.equal(
      await page.locator("[role=status]").first().textContent(),
      "Saving on this browser…",
    );
    await release();
    await waitForSave();
    checks.push("an earlier save cannot mark a newer edit as saved");
    assert.deepEqual(browserErrors, []);
    assert.deepEqual(externalRequests, []);
  },
);
await writeFile(
  "output/qualification.json",
  JSON.stringify(
    {
      source,
      status: "passed",
      environment: "local static assets / Playwright Chromium",
      engine: "0.18.1",
      checks,
      startupGeometry,
      temporaryResources: "owned profile/download root removed",
      production: "unverified",
      physicalDevices: "unverified",
    },
    null,
    2,
  ),
);
console.log(JSON.stringify({ source, status: "passed", checks }));
