import { convertToExcalidrawElements } from "@excalidraw/excalidraw";
import type { LibraryItem } from "@excalidraw/excalidraw/types";
import {
  buildPreset,
  INK,
  librarySpecs,
  presetCatalog,
  projects,
  type PresetName,
  type ProjectName,
} from "./diagrams.mjs";

let presetFont: Promise<void> | undefined;
export const PRESET_FONT_ERROR =
  "The example font is unavailable. Your drawing is unchanged. Save editable, then reload when connected.";
/** Wait for the native registered font before measuring any new preset text. */
export function preparePresetFont(): Promise<void> {
  return (presetFont ??= new Promise<void>((resolve, reject) => {
    let frame = 0;
    let settled = false;
    const timer = setTimeout(() => finish(new Error(PRESET_FONT_ERROR)), 8000);
    function finish(error?: unknown) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      if (error) reject(error);
      else resolve();
    }
    function registered() {
      const available = [...document.fonts].some(
        (font) => font.family.replace(/["']/g, "") === "Excalifont",
      );
      if (!available) {
        frame = requestAnimationFrame(registered);
        return;
      }
      void document.fonts
        .load("32px Excalifont", "Creator journey ·")
        .then((fonts) => {
          if (!fonts.length || fonts.some((font) => font.status !== "loaded"))
            finish(new Error(PRESET_FONT_ERROR));
          else finish();
        }, finish);
    }
    registered();
  }).catch(() => {
    // A failed native FontFace can stay rejected for this document's lifetime.
    // Recovery is an explicit saved-drawing reload, never a promised in-page retry.
    throw new Error(PRESET_FONT_ERROR);
  }));
}

/** Shared with the local MCP adapter so there is one project/preset source. */
export { projects };
export type Project = keyof typeof projects;

export const presets = presetCatalog;
export type Preset = keyof typeof presets;

/** Call preparePresetFont() before measuring newly generated scene elements. */
export function makePreset(
  name: Preset,
  project: Project,
  offsetY = 0,
  ink = INK,
) {
  const elements = buildPreset(
    name as PresetName,
    project as ProjectName,
    ink,
  ).map((element) => ({ ...element, y: (element.y ?? 0) + offsetY }));
  // Excalidraw 0.18.1 insets skeletons by 0.5 but binds with a minimum
  // gap of 1. Start new horizontal flows at the rounded side's binding
  // position so the first Undo does not shorten their arrows.
  const chip = elements.find((e) => e.id === "preset-flow-1");
  if (
    chip?.type === "rectangle" &&
    chip.roundness?.type === 3 &&
    chip.width &&
    chip.height
  ) {
    const dx = chip.width / 2 + 1;
    const inset = dx / Math.hypot(dx, chip.height / 2 + 1) - 0.5;
    for (const [i, e] of elements.entries()) {
      if (
        e.type !== "arrow" ||
        !e.id?.startsWith("preset-flow-arrow-") ||
        !e.width ||
        e.height !== 0
      )
        continue;
      // Let the native converter create both points from the adjusted width.
      const { points, ...arrow } = e;
      elements[i] = { ...arrow, x: e.x + inset, width: e.width - 2 * inset };
    }
  }
  return convertToExcalidrawElements(elements);
}

/** Stable ids keep the built-in library merged with, never duplicated over, the owner's own items. */
export function makeLibraryItems(): LibraryItem[] {
  return librarySpecs
    .filter((item) => item.native !== false)
    .map((item) => ({
      id: `ldraw-${item.id}`,
      status: "published" as const,
      name: item.name,
      created: 1_761_350_400_000,
      elements: convertToExcalidrawElements(item.elements, {
        regenerateIds: false,
      }),
    }));
}
