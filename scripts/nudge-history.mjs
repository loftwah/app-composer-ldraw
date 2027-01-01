// Excalidraw 0.18.1 moves the selection on keydown and binds arrows on
// keyup, but omits the history capture. updateScene excludes uncommitted
// local changes. Use the editor's own store when the gesture finishes.
// Remove this backport when the unmodified editor passes verify-selection.
export function captureNudge(code) {
  let matches = 0;
  const result = code.replace(
    /(this\.state\.zoom\s*\)\s*[,;]\s*)(this\.setState\(\{\s*suggestedBindings:\s*\[\]\s*\}\)\)?[,;]\s*(?:\}\s*if\s*\(!)?(\w+)\.altKey[^;]{0,40}this\.flowChartNavigator\.isExploring)/g,
    (_, start, end, event) => {
      matches++;
      return (
        start +
        `(${event}.target?.matches?.(".excalidraw") && !${event}.altKey && !${event}.ctrlKey && !${event}.metaKey && this.store.shouldCaptureIncrement()),` +
        end
      );
    },
  );
  if (matches !== 1)
    throw Error(
      "Review Excalidraw keyboard history before upgrading the editor.",
    );
  return result;
}

export function nudgeHistoryPlugin() {
  return {
    name: "ldraw-excalidraw-nudge-history",
    enforce: "pre",
    transform(code, id) {
      if (
        /\/@excalidraw\/excalidraw\/dist\/(prod|dev)\/index\.js(?:\?|$)/.test(
          id,
        )
      )
        return { code: captureNudge(code), map: null };
    },
  };
}
