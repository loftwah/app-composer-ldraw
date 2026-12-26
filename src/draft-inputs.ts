import type {
  AppState,
  BinaryFiles,
  ExcalidrawImperativeAPI,
} from "@excalidraw/excalidraw/types";

type Elements = ReturnType<
  ExcalidrawImperativeAPI["getSceneElementsIncludingDeleted"]
>;

// Excalidraw 0.18.1 exports these four app settings to local JSON. Selection,
// zoom and scroll are transient. Recheck the export fields on library upgrades.
function settings(state: AppState) {
  const { gridSize, gridStep, gridModeEnabled, viewBackgroundColor } = state;
  return { gridSize, gridStep, gridModeEnabled, viewBackgroundColor };
}

export function draftInputs(
  elements: Elements,
  state: AppState,
  files: BinaryFiles,
) {
  const saved = settings(state);
  // Native edits can mutate the same element. Keep the version values
  // separately and also check identity for restored or replaced elements.
  const scene = elements.map((element) => ({
    element,
    version: element.version,
    nonce: element.versionNonce,
    index: element.index,
    deleted: element.isDeleted,
  }));
  const images = Object.entries(files).map(
    ([id, file]) => [id, { ...file }] as const,
  );

  return (next: Elements, app: AppState, blobs: BinaryFiles) => {
    if (
      next.length !== scene.length ||
      app.gridSize !== saved.gridSize ||
      app.gridStep !== saved.gridStep ||
      app.gridModeEnabled !== saved.gridModeEnabled ||
      app.viewBackgroundColor !== saved.viewBackgroundColor ||
      Object.keys(blobs).length !== images.length
    )
      return false;
    for (const [id, file] of images) {
      const image = blobs[id];
      if (
        !image ||
        image.id !== file.id ||
        image.mimeType !== file.mimeType ||
        image.dataURL !== file.dataURL ||
        image.created !== file.created ||
        image.lastRetrieved !== file.lastRetrieved ||
        image.version !== file.version
      )
        return false;
    }
    for (let i = 0; i < next.length; i++) {
      const item = next[i],
        prior = scene[i];
      if (
        item !== prior.element ||
        item.version !== prior.version ||
        item.versionNonce !== prior.nonce ||
        item.index !== prior.index ||
        item.isDeleted !== prior.deleted
      )
        return false;
    }
    return true;
  };
}
