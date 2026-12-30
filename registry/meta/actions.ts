import type { Category } from "./types.ts";

export const actions: Category = {
  slug: "actions",
  title: "Actions",
  description: "Buttons and controls that do something.",
  items: [
    {
      name: "button",
      title: "Button",
      description: "A button with eight variants, eight sizes and a built-in loading state.",
      use: "any action a person triggers, from the main call to action to icon buttons.",
      keywords: ["cta", "icon button", "submit"],
    },
    { name: "toggle-group", title: "Toggle group", description: "On and off buttons, alone or in a bar.", use: "formatting tools and view options that can be combined.", avoid: "one choice from a set; use segmented-control.", keywords: ["toggle", "toolbar", "format bar"] },
  ],
};
