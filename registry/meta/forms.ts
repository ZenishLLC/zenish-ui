import type { Category } from "./types.ts";

export const forms: Category = {
  slug: "forms",
  title: "Forms",
  description: "Fields and controls for entering and choosing values.",
  items: [
    { name: "field", title: "Field", description: "A label, help text and error message wired to one control.", use: "every labeled input, select or textarea in a form.", keywords: ["form field", "label", "validation"] },
    { name: "input", title: "Input", description: "A text input in three sizes, with a group for icons and trailing controls.", use: "single-line text, email, search and URL entry.", keywords: ["text field", "input group"] },
    { name: "select", title: "Select", description: "A menu for picking one option, with icons and descriptions.", use: "choosing one of about 4 to 15 known options.", avoid: "long lists that need search.", keywords: ["dropdown", "picker"] },
    { name: "checkbox", title: "Checkbox", description: "A checkbox whose mark draws itself, with label, description and mixed state.", use: "turning independent options on or off inside a form.", avoid: "settings that apply immediately; use switch.", keywords: ["check", "indeterminate"] },
    { name: "switch", title: "Switch", description: "A toggle whose thumb stretches while pressed.", use: "a setting that takes effect right away.", avoid: "options saved with a form; use checkbox.", keywords: ["toggle"] },
  ],
};
