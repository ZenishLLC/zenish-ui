import type { Category, ItemMeta } from "../../registry/meta/types";
import raw from "../generated/catalog.json";

export type CatalogItem = ItemMeta & { kind: string; npm: string[]; local: string[]; path: string };
export type CatalogCategory = Omit<Category, "items"> & { items: CatalogItem[] };

export const catalog = raw as CatalogCategory[];
export const allItems = catalog.flatMap((c) => c.items.map((item) => ({ ...item, category: c })));
export const repo = "ZenishLLC/zenish-ui";
export const installCommand = (name: string) => `npx shadcn@latest add ${repo}/${name}`;
