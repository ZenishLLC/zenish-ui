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
    { name: "data-table", title: "Data table", description: "A table with search, sorting, selection, bulk actions, paging and loading rows.", use: "managing a list of records.", avoid: "a few read-only rows; use table.", keywords: ["data grid", "sortable", "crm"] },
    { name: "list-item", title: "List item", description: "A row with media, text and trailing content, as a plain row, link or button.", use: "settings, people, files and search results.", keywords: ["row", "item", "settings row"] },
    { name: "stat", title: "Stat", description: "A figure with its change and room for a small chart.", use: "headline numbers on a dashboard.", keywords: ["kpi", "metric", "number"] },
    { name: "timeline", title: "Timeline", description: "Events in order, with icons, tones and attached content.", use: "history, audit logs and activity.", keywords: ["activity", "feed", "history"] },
    { name: "carousel", title: "Carousel", description: "Slides on native scroll snapping, with dots and arrows.", use: "photos, quotes and cards that do not all need to be seen.", keywords: ["slider", "gallery"] },
    { name: "sortable-list", title: "Sortable list", description: "Rows reordered by drag or arrow keys, with spoken updates.", use: "priorities, playlists and field order.", keywords: ["drag and drop", "reorder"] },
    { name: "image-compare", title: "Image compare", description: "Two images under a draggable divider.", use: "before and after views.", keywords: ["before after", "slider"] },
  ],
};
