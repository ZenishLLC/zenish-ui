import type { Category } from "./types.ts";

export const navigation: Category = {
  slug: "navigation",
  title: "Navigation",
  description: "Ways to move between views.",
  items: [
    { name: "tabs", title: "Tabs", description: "Tabs with a sliding indicator in segmented, underline and pill styles.", use: "switching between views of the same thing.", keywords: ["segmented", "tab bar"] },
  ],
};
