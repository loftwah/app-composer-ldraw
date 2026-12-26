import test from "node:test";
import assert from "node:assert/strict";
import { selectionScene } from "../src/selection.ts";
const elements = [
  { id: "stage", type: "frame" },
  {
    id: "a",
    type: "rectangle",
    frameId: "stage",
    boundElements: [
      { id: "text", type: "text" },
      { id: "arrow", type: "arrow" },
    ],
  },
  { id: "text", type: "text", containerId: "a", text: "Start" },
  {
    id: "arrow",
    type: "arrow",
    startBinding: { elementId: "a" },
    endBinding: { elementId: "b" },
  },
  { id: "b", type: "rectangle" },
  { id: "art", type: "image", frameId: "stage", fileId: "icon" },
  {
    id: "deleted",
    type: "image",
    isDeleted: true,
    fileId: "secret",
    frameId: "stage",
  },
];
const files = { icon: { dataURL: "local" }, secret: { dataURL: "elsewhere" } };
test("selecting a frame carries its contents and only the files in use", () => {
  const before = structuredClone(elements);
  const result = selectionScene(elements, files, { stage: true });
  assert.deepEqual(
    result.elements.map((e) => e.id),
    ["stage", "a", "text", "art"],
  );
  assert.deepEqual(result.files, { icon: files.icon });
  assert.deepEqual(result.elements[1].boundElements, [
    { id: "text", type: "text" },
  ]);
  assert.deepEqual(elements, before);
});
test("a label retains its shape, with no references to outside frames or connectors", () => {
  for (const selected of [{ a: true }, { text: true }]) {
    const { elements: copied, files: images } = selectionScene(
      elements,
      files,
      selected,
    );
    assert.deepEqual(
      copied.map((e) => e.id),
      ["a", "text"],
    );
    assert.equal(copied[0].frameId, null);
    assert.deepEqual(copied[0].boundElements, [{ id: "text", type: "text" }]);
    assert.deepEqual(images, {});
  }
});
test("preserve internal arrow binding, detach external endpoint, never widen an empty selection", () => {
  const { elements: copied } = selectionScene(elements, files, {
    arrow: true,
    a: true,
  });
  assert.deepEqual(copied[2].startBinding, { elementId: "a" });
  assert.equal(copied[2].endBinding, null);
  assert.throws(
    () => selectionScene(elements, files, { deleted: true }),
    /Select something/,
  );
  assert.throws(
    () => selectionScene(elements, {}, { art: true }),
    /unavailable/,
  );
});
