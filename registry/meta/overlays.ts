import type { Category } from "./types.ts";

export const overlays: Category = {
  slug: "overlays",
  title: "Overlays",
  description: "Surfaces that open above the page.",
  items: [
    { name: "dialog", title: "Dialog", description: "A centered modal with header, body and footer parts.", use: "a short task or decision that needs full attention.", keywords: ["modal", "popup"] },
    { name: "menu", title: "Menu", description: "Dropdown and right-click menus with submenus, checkboxes and shortcuts.", use: "a list of actions behind one button or a right click.", avoid: "choosing a form value; use select.", keywords: ["dropdown menu", "context menu"] },
    { name: "tooltip", title: "Tooltip", description: "A short label on hover and focus.", use: "naming icon buttons and explaining truncated text.", avoid: "content people need to read or click.", keywords: ["hint"] },
  ],
};
