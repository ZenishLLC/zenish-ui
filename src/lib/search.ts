import raw from "../generated/search.json";

export type SearchItem = { name: string; title: string; description: string; use: string; keywords: string[]; /** Shown on a full page instead of a small frame. */ page: boolean };
export type SearchCategory = { slug: string; title: string; description: string; items: SearchItem[] };
export const search = raw as SearchCategory[];
