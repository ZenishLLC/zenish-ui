import type { Category } from "./types.ts";

export const data: Category = {
  slug: "data",
  title: "Data display",
  description: "Surfaces and labels for showing content.",
  items: [
    { name: "card", title: "Card", description: "A surface in raised, tray and outline styles, with header, footer and inset parts.", use: "grouping one piece of related content.", keywords: ["panel", "surface", "tray"] },
    { name: "badge", title: "Badge", description: "A small label in seven tones with an optional live dot.", use: "status, category and version labels.", keywords: ["tag", "status", "pill"] },
  ],
};
