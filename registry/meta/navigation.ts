import type { Category } from "./types.ts";

export const navigation: Category = {
  slug: "navigation",
  title: "Navigation",
  description: "Ways to move between views.",
  items: [
    { name: "tabs", title: "Tabs", description: "Tabs with a sliding indicator in segmented, underline and pill styles.", use: "switching between views of the same thing.", keywords: ["segmented", "tab bar"] },
    { name: "breadcrumb", title: "Breadcrumb", description: "A path back up, with middle levels folded into a menu.", use: "showing where a page sits in a hierarchy.", keywords: ["path"] },
    { name: "pagination", title: "Pagination", description: "Page buttons whose arrows never shift.", use: "moving through numbered pages of results.", keywords: ["pages", "pager"] },
    { name: "sidebar", wide: true, title: "Sidebar", description: "App navigation that collapses to an icon rail and becomes a drawer on phones.", use: "the main navigation of a web app.", avoid: "marketing sites; use navigation-menu.", keywords: ["app shell", "nav", "rail"] },
    { name: "navigation-menu", title: "Navigation menu", description: "A site header menu whose panel slides and resizes between sections.", use: "the top navigation of a marketing or docs site.", keywords: ["mega menu", "header"] },
    { name: "stepper", title: "Stepper", description: "Numbered steps with done, active and upcoming states.", use: "checkout, setup and other flows with a fixed order.", keywords: ["wizard", "steps", "progress tracker"] },
    { name: "dock", title: "Dock", description: "Icons that swell under the pointer.", use: "a small set of tools or apps in a playful interface.", avoid: "primary navigation with more than about 8 items; use sidebar.", keywords: ["macos", "magnify"] },
    { name: "tree-view", title: "Tree view", description: "Nested items with guides and the full tree keyboard pattern.", use: "files, folders and other deep hierarchies.", keywords: ["file tree", "explorer"] },
    { name: "table-of-contents", title: "Table of contents", description: "Section links with a marker that follows the reader.", use: "docs and long articles.", keywords: ["toc", "scrollspy"] },
    { name: "bottom-nav", title: "Bottom navigation", description: "A floating tab bar whose active item widens to show its name.", use: "the main sections of a phone app.", avoid: "desktop; use sidebar.", keywords: ["tab bar", "mobile nav"] },
    { name: "menubar", title: "Menubar", description: "A row of menus like a desktop app.", use: "editors and tools with many commands.", avoid: "websites; use navigation-menu.", keywords: ["file menu", "desktop"] },
    { name: "user-menu", title: "User menu", description: "An account button for a sidebar or header, with its menu.", use: "profile, settings and sign out.", keywords: ["account", "profile menu", "avatar menu"] },
  ],
};
