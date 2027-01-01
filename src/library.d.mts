import type { CompositionEntry, PortfolioArtwork } from "./portfolio.mjs";

export type LibraryEntry =
  | (PortfolioArtwork & { kind: "artwork" })
  | (CompositionEntry & {
      kind: "composition";
      file: string;
      thumb: string;
      category: "template";
    });

export const LIBRARY_FAVOURITES_KEY: string;
export const LIBRARY_RECENT_KEY: string;
export const RECENT_LIMIT: number;
export const SPECIAL_PROJECTS: Array<{ key: string; label: string }>;
export const assetEntries: LibraryEntry[];
export type SearchEntry = {
  id: string;
  tags?: readonly string[];
  facts?: readonly string[];
  sources?: readonly string[];
} & Partial<Record<
  "kind" | "scene" | "project" | "category" | "file" | "title" | "name" |
  "description" | "collection" | "subtitle" | "projectLabel" | "status" |
  "statusLabel" | "credit" | "note" | "use" | "summary", string
>>;
export function artworkCustomData(item: PortfolioArtwork): Record<string, string>;
export function entryKey(entry: SearchEntry): string;
export function searchHaystack(entry: SearchEntry): string;
export function matchesQuery(entry: SearchEntry, query: string): boolean;
export function filterEntries<T extends SearchEntry>(
  entries: T[],
  options?: {
    project?: string;
    category?: string;
    query?: string;
    favouriteIds?: Set<string>;
    recentIds?: string[];
  },
): T[];
export function categoriesFor(entries?: SearchEntry[]): Array<{
  key: string;
  label: string;
  count: number;
}>;
export function readStringArray(key: string): string[];
export function writeStringArray(key: string, values: string[]): boolean;
export function toggleFavourite(ids: Set<string>, key: string): Set<string>;
export function pushRecent(list: string[], key: string): string[];
export function projectGroupsFor(entries?: SearchEntry[]): Array<{
  group: string;
  projects: Array<{ key: string; label: string; accent: string; count: number }>;
}>;
export function statusTone(status: string | undefined): string;
export { artworkCategories, portfolioProjects };
