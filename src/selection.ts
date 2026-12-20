import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";

type Elements = ReturnType<ExcalidrawImperativeAPI["getSceneElements"]>;
type Files = ReturnType<ExcalidrawImperativeAPI["getFiles"]>;

// Use the editor's actual selection (including its group editing rules).
// A frame owns its contents, a shape owns its label. Arrows never pull in
// neighbouring shapes just because their endpoints were bound to them.
export function selectionScene(
  elements: Elements,
  files: Files,
  selected: Readonly<Record<string, boolean>>,
) {
  const live = elements.filter((element) => !element.isDeleted);
  const ids = new Set(
    live
      .filter((el) => Object.hasOwn(selected, el.id) && selected[el.id])
      .map((el) => el.id),
  );
  if (!ids.size)
    throw new Error(
      "Select something on the canvas or turn off Selection only to export the whole drawing.",
    );

  const children = new Map<string, string[]>();
  const attach = (owner: string, child: string) => {
    const list = children.get(owner) ?? [];
    list.push(child);
    children.set(owner, list);
  };
  for (const element of live) {
    if (element.frameId) attach(element.frameId, element.id);
    if (element.type === "text" && element.containerId) {
      attach(element.containerId, element.id);
      if (ids.has(element.id)) ids.add(element.containerId);
    }
  }
  // Set iteration visits newly added descendants once, even for a cyclic import.
  for (const id of ids)
    for (const child of children.get(id) ?? []) ids.add(child);

  const included = live.filter((el) => ids.has(el.id));
  const present = new Set(included.map((el) => el.id));
  const usedFiles = new Set<string>();
  const copies = included.map((el) => {
    if (el.type === "image" && el.fileId) {
      if (!Object.hasOwn(files, el.fileId))
        throw Error(
          "An image in the selection is unavailable. Reopen the saved drawing and try again.",
        );
      usedFiles.add(el.fileId);
    }
    return {
      ...el,
      frameId: el.frameId && present.has(el.frameId) ? el.frameId : null,
      boundElements:
        el.boundElements?.filter((binding) => present.has(binding.id)) ?? null,
      ...(el.type === "text" && el.containerId && !present.has(el.containerId)
        ? { containerId: null }
        : {}),
      ...(el.type === "arrow"
        ? {
            startBinding:
              el.startBinding && present.has(el.startBinding.elementId)
                ? el.startBinding
                : null,
            endBinding:
              el.endBinding && present.has(el.endBinding.elementId)
                ? el.endBinding
                : null,
          }
        : {}),
    };
  });
  return {
    elements: copies,
    files: Object.fromEntries(
      Object.entries(files).filter(([id]) => usedFiles.has(id)),
    ),
  };
}
