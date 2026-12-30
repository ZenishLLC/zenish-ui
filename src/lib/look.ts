import { presets, presetVars } from "../../registry/meta/themes";

export const corners = [
  { value: "sharp", label: "Sharp", radius: "0.375rem" },
  { value: "default", label: "Default", radius: "0.75rem" },
  { value: "round", label: "Round", radius: "1.125rem" },
] as const;
export type Look = { accent: string; corner: (typeof corners)[number]["value"] };
export const plain: Look = { accent: "blue", corner: "default" };

const choiceKey = "zenish-look-choice";
const cssKey = "zenish-look";

export function lookCss({ accent, corner }: Look) {
  const preset = presets.find((entry) => entry.name === accent);
  const rules = (tone: { brand: string; chart: string }) => Object.entries(presetVars(tone)).map(([name, value]) => `--${name}:${value}`).join(";");
  const color = preset ? `:root:not(.dark){${rules(preset.light)}}:root.dark{${rules(preset.dark)}}` : "";
  const radius = corner === "default" ? "" : `:root{--radius:${corners.find((entry) => entry.value === corner)!.radius}}`;
  return color + radius;
}

/** Runs before the first paint on every page and preview frame, and follows changes made in other frames. */
export const lookScript = `(function(){var d=document.documentElement;function get(k){try{return localStorage.getItem(k)}catch(e){return null}}function theme(){var t=get("theme");d.classList.toggle("dark",t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches))}function look(){var c=get("${cssKey}"),s=document.getElementById("${cssKey}");if(!c){if(s)s.textContent="";return}if(!s){s=document.createElement("style");s.id="${cssKey}";document.head.append(s)}s.textContent=c}theme();look();addEventListener("storage",function(e){if(e.key==="theme"||!e.key)theme();if(e.key==="${cssKey}"||!e.key)look()});addEventListener("zenish-look",look)})()`;

export function readLook(): Look {
  try {
    const saved = JSON.parse(localStorage.getItem(choiceKey) ?? "null") as Look | null;
    if (saved && corners.some((entry) => entry.value === saved.corner)) return saved;
  } catch {
    // Storage can be blocked or hold something old.
  }
  return plain;
}

export function saveLook(look: Look) {
  try {
    localStorage.setItem(choiceKey, JSON.stringify(look));
    localStorage.setItem(cssKey, lookCss(look));
  } catch {
    // Without storage there is nothing to share with the other frames.
  }
  dispatchEvent(new Event("zenish-look"));
}
