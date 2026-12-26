import assert from "node:assert/strict";
import test from "node:test";
import { draftInputs } from "../src/draft-inputs.ts";

test("transient views match but changing a saved setting invalidates the draft", () => {
  const app = {
    gridSize: 20,
    gridStep: 5,
    gridModeEnabled: false,
    viewBackgroundColor: "#fff",
  };
  const matches = draftInputs([], app, {});
  assert.ok(
    matches(
      [],
      {
        ...app,
        scrollX: 10,
        zoom: { value: 2 },
        selectedElementIds: { a: true },
      },
      {},
    ),
  );
  for (const field of Object.keys(app)) {
    assert.equal(matches([], { ...app, [field]: undefined }, {}), false, field);
  }
});

test("native mutations, restored elements, reorder and deletion invalidate the draft", () => {
  const first = { version: 1, versionNonce: 42, isDeleted: false, index: "a0" };
  const second = { ...first, index: "a1" };
  const matches = draftInputs([first, second], {}, {});
  assert.ok(matches([first, second], {}, {}));
  for (const next of [[first], [second, first], [{ ...first }, second]]) {
    assert.equal(matches(next, {}, {}), false);
  }
  for (const key of Object.keys(first)) {
    const previous = first[key];
    first[key] = undefined;
    assert.equal(matches([first, second], {}, {}), false, key);
    first[key] = previous;
  }
});

test("changed bytes under an existing file ID cannot reuse the previous draft", () => {
  const files = { image: { id: "image", dataURL: "first" } };
  const matches = draftInputs([], {}, files);
  assert.ok(matches([], {}, files));
  assert.equal(matches([], {}, {}), false);
  files.image.dataURL = "second";
  assert.equal(matches([], {}, files), false);
});
