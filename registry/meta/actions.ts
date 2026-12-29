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
  ],
};
