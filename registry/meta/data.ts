import type { Category } from "./types.ts";

export const data: Category = {
  slug: "data",
  title: "Data display",
  description: "Surfaces and labels for showing content.",
  items: [
    { name: "card", title: "Card", description: "A surface in raised, tray and outline styles, with header, footer and inset parts.", use: "grouping one piece of related content.", keywords: ["panel", "surface", "tray"] },
    { name: "badge", title: "Badge", description: "A small label in seven tones with an optional live dot.", use: "status, category and version labels.", keywords: ["tag", "status", "pill"] },
    { name: "avatar", title: "Avatar", description: "A picture or tinted initials with presence, plus an overlapping group.", use: "people, teams and workspaces.", keywords: ["profile picture", "avatar group", "presence"] },
    { name: "table", title: "Table", description: "Table parts with aligned numbers and sideways scrolling.", use: "simple read-only rows.", avoid: "sorting, filtering or selection; use data-table.", keywords: ["grid", "rows"] },
    { name: "accordion", title: "Accordion", description: "Sections that open and close, as lines or cards.", use: "FAQs and optional details.", keywords: ["collapse", "faq", "disclosure"] },
    { name: "scroll-area", title: "Scroll area", description: "A scroll container with a quiet scrollbar and faded edges.", use: "lists that scroll inside a fixed panel.", keywords: ["scrollbar", "overflow"] },
    { name: "separator", title: "Separator", description: "A hairline, with an optional label.", use: "dividing groups when spacing alone is not enough.", keywords: ["divider", "hr"] },
    { name: "kbd", title: "Kbd", description: "Keyboard keys that screen readers can name.", use: "showing a shortcut.", keywords: ["shortcut", "hotkey"] },
  ],
};
