import type { Category, ItemMeta } from "../../registry/meta/types";
import type { Api } from "../../scripts/read-props";
import rawApi from "../generated/api.json";
import raw from "../generated/catalog.json";
import rawGuides from "../generated/guides.json";

/** Everything known about each item. Heavy, so import it from server code only. */
export type CatalogItem = ItemMeta & { kind: string; npm: string[]; local: string[]; path: string };
export type CatalogCategory = Omit<Category, "items"> & { items: CatalogItem[] };
export type Guide = { slug: string; title: string; description: string; section: string; order: number; body: string };

export const catalog = raw as CatalogCategory[];
export const allItems = catalog.flatMap((c) => c.items.map((item) => ({ ...item, category: c })));
export const findItem = (name: string) => allItems.find((item) => item.name === name);
export const isPage = (item: CatalogItem) => item.kind === "blocks" || !!item.wide;

export const api = rawApi as unknown as Record<string, Api>;
export const guides = rawGuides as Guide[];
