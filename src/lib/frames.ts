const taller = ["alert", "calendar", "color-picker", "data-table", "device-frame", "email-draft", "emoji-picker", "file-upload", "image-trail", "json-viewer", "orbit", "prize-wheel", "spotlight-card", "swipe-deck", "ticket", "tree-table"];
const tallest = ["folder", "lightbox", "masonry", "notification-stack"];

/** Height of a preview in the gallery. Known before the preview loads, so the page never jumps. */
export function frameHeight(name: string, category: string) {
  if (tallest.includes(name)) return "basis-108";
  if (category === "charts") return "basis-96";
  return taller.includes(name) ? "basis-88" : "basis-64";
}
