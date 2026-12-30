import type { Category } from "./types.ts";

export const navigation: Category = {
  slug: "navigation",
  title: "Navigation",
  description: "Ways to move between views.",
  items: [
    { name: "tabs", title: "Tabs", description: "Tabs with a sliding indicator in segmented, underline and pill styles.", use: "switching between views of the same thing.", keywords: ["segmented", "tab bar"] },
    { name: "breadcrumb", title: "Breadcrumb", description: "A path back up, with middle levels folded into a menu.", use: "showing where a page sits in a hierarchy.", keywords: ["path"] },
    { name: "pagination", title: "Pagination", description: "Page buttons whose arrows never shift.", use: "moving through numbered pages of results.", keywords: ["pages", "pager"] },
  ],
};
