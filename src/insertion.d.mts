import type { BinaryFileData } from "@excalidraw/excalidraw/types";

export type Viewport = {
  width: number;
  height: number;
  scrollX: number;
  scrollY: number;
  zoom?: { value: number };
};
export type Geometry = {
  x: number;
  y: number;
  width: number;
  height: number;
  isDeleted?: boolean;
};
export type Bounds = {
  left: number;
  top: number;
  width: number;
  height: number;
};
type Binding = { elementId: string };
export type SceneElement = Geometry & {
  id: string;
  fileId?: string | null;
  groupIds?: readonly string[];
  frameId?: string | null;
  containerId?: string | null;
  boundElements?: readonly { id: string }[] | null;
  startBinding?: Binding | null;
  endBinding?: Binding | null;
};
export type Scene = {
  elements: readonly SceneElement[];
  files?: Record<string, BinaryFileData>;
  appState?: object;
};
export type SceneCopy = Scene & {
  elements: SceneElement[];
  files: Record<string, BinaryFileData>;
};

export function fitSize(
  width: number,
  height: number,
  maxWidth: number,
  maxHeight?: number,
): { width: number; height: number };
export function maxArtworkSize(category: string): {
  width: number;
  height: number;
};
export function viewportCenter(appState?: Partial<Viewport>): {
  x: number;
  y: number;
};
export function boundsOf(elements: readonly Geometry[]): Bounds;
export function translateElements<T extends Geometry>(
  elements: readonly T[],
  dx: number,
  dy: number,
): T[];
export function centerElements<T extends Geometry>(
  elements: readonly T[],
  appState: Partial<Viewport>,
): T[];
export function placeNearViewport<T extends Geometry>(
  elements: readonly T[],
  appState: Viewport,
  existing?: readonly Geometry[],
): T[];
export function isFullyVisible(
  elements: readonly Geometry[],
  appState: Viewport,
): boolean;
export function remapScene(scene: Scene, prefix: string): SceneCopy;
export function sceneElementsForAdd(
  scene: Scene,
  appState: Partial<Viewport>,
  prefix: string,
): SceneCopy & { appState: { viewBackgroundColor: string } };
