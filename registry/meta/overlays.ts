import type { Category } from "./types.ts";

export const overlays: Category = {
  slug: "overlays",
  title: "Overlays",
  description: "Surfaces that open above the page.",
  items: [
    { name: "dialog", title: "Dialog", description: "A centered modal with header, body and footer parts.", use: "a short task or decision that needs full attention.", keywords: ["modal", "popup"] },
    { name: "menu", title: "Menu", description: "Dropdown and right-click menus with submenus, checkboxes and shortcuts.", use: "a list of actions behind one button or a right click.", avoid: "choosing a form value; use select.", keywords: ["dropdown menu", "context menu"] },
    { name: "tooltip", title: "Tooltip", description: "A short label on hover and focus.", use: "naming icon buttons and explaining truncated text.", avoid: "content people need to read or click.", keywords: ["hint"] },
    { name: "alert-dialog", title: "Alert dialog", description: "A confirmation that must be answered, with a pending state for async actions.", use: "confirming something hard to undo.", avoid: "routine forms; use dialog.", keywords: ["confirm", "delete"] },
    { name: "drawer", title: "Drawer", description: "A panel from the right, left or bottom that can be swiped away.", use: "editing details without leaving the page, and sheets on phones.", keywords: ["sheet", "side panel", "bottom sheet"] },
    { name: "popover", title: "Popover", description: "A small anchored panel for settings or a short form.", use: "controls that belong to one button.", avoid: "plain text hints; use tooltip.", keywords: ["dropdown"] },
    { name: "hover-card", title: "Hover card", description: "A preview that appears when someone rests on a link.", use: "previewing a person, page or record behind a link.", avoid: "information found nowhere else.", keywords: ["preview", "link preview"] },
    { name: "command-palette", title: "Command palette", description: "A keyboard-first search over commands, with groups and shortcuts.", use: "fast access to actions and pages in an app.", keywords: ["cmdk", "spotlight", "search"] },
    { name: "tour", title: "Tour", description: "A spotlight that steps through parts of the page.", use: "introducing a new screen in under five steps.", avoid: "permanent help; use tooltip or docs.", keywords: ["onboarding", "walkthrough", "coach marks"] },
    { name: "confirm-popover", title: "Confirm popover", description: "A small confirmation next to the button that was pressed.", use: "light confirmations, such as removing one row.", avoid: "serious or irreversible actions; use alert-dialog.", keywords: ["popconfirm", "inline confirm"] },
    { name: "radial-menu", title: "Radial menu", description: "Actions in a ring around the pointer on right-click or long press.", use: "three to eight frequent actions on a canvas or picture.", avoid: "long lists; use menu.", keywords: ["pie menu", "context menu"] },
  ],
};
