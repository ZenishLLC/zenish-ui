/** Items that hide their best part behind a click. The gallery shows them open. */
const hovered = ["tooltip", "hover-card"];
const clicked = ["alert-dialog", "command-palette", "confirm-popover", "date-picker", "dialog", "drawer", "gooey-menu", "menu", "menubar", "model-picker", "navigation-menu", "popover", "select", "toast", "tour", "user-menu"];
export const opensInGallery = (name: string) => hovered.includes(name) || clicked.includes(name) || name === "radial-menu";

/** Opens a demo the way a person would. Used only in still previews, which cannot take focus. */
export function openDemo(name: string) {
  const root = document.querySelector("[data-preview]");
  const target = root?.querySelector<HTMLElement>(name === "radial-menu" ? "[role=status]" : "button, [role=combobox], a[href]");
  if (!target) return;
  // Popups move focus into themselves. In a frame that would pull it away from the page around it.
  HTMLElement.prototype.focus = () => {};
  // Lists open downward, so their trigger moves up to leave room.
  if (["confirm-popover", "date-picker", "menu", "navigation-menu", "popover", "select"].includes(name)) root!.setAttribute("style", "place-items:start center;padding-top:28px");
  const box = target.getBoundingClientRect();
  const at = { bubbles: true, cancelable: true, clientX: box.left + box.width / 2, clientY: box.top + box.height / 2, pointerType: "mouse" };
  if (name === "radial-menu") return void target.dispatchEvent(new MouseEvent("contextmenu", at));
  if (hovered.includes(name)) {
    for (const type of ["pointerover", "pointerenter", "pointermove"]) target.dispatchEvent(new PointerEvent(type, at));
    for (const type of ["mouseover", "mouseenter", "mousemove"]) target.dispatchEvent(new MouseEvent(type, at));
    return;
  }
  target.dispatchEvent(new PointerEvent("pointerdown", at));
  target.dispatchEvent(new MouseEvent("mousedown", at));
  target.dispatchEvent(new PointerEvent("pointerup", at));
  target.dispatchEvent(new MouseEvent("mouseup", at));
  target.click();
}
