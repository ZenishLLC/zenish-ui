const taller = ["alert", "alert-dialog", "calendar", "color-picker", "command-palette", "data-table", "date-picker", "device-frame", "dialog", "drawer", "email-draft", "emoji-picker", "file-upload", "image-trail", "json-viewer", "menu", "navigation-menu", "orbit", "popover", "prize-wheel", "radial-menu", "spotlight-card", "swipe-deck", "ticket", "tour", "tree-table", "user-menu"];
const tallest = ["folder", "lightbox", "masonry", "notification-stack"];

/** Height of a preview in the gallery. Known before the preview loads, so the page never jumps. */
export function frameHeight(name: string, category: string) {
  if (tallest.includes(name)) return "basis-108";
  if (category === "charts") return "basis-96";
  return taller.includes(name) ? "basis-88" : "basis-64";
}
