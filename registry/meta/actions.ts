import type { Category } from "./types.ts";

export const actions: Category = {
  slug: "actions",
  title: "Actions",
  description: "Buttons and controls that do something.",
  items: [
    {
      name: "button",
      title: "Button",
      description: "A button with eight variants, eight sizes and a loading state, plus a matching ButtonLink.",
      use: "any action a person triggers, from the main call to action to icon buttons.",
      keywords: ["cta", "icon button", "submit"],
    },
    { name: "toggle-group", title: "Toggle group", description: "On and off buttons, alone or in a bar.", use: "formatting tools and view options that can be combined.", avoid: "one choice from a set; use segmented-control.", keywords: ["toggle", "toolbar", "format bar"] },
    { name: "copy-button", title: "Copy button", description: "Copies text and confirms with an icon swap and a spoken status.", use: "commands, keys, links and code.", keywords: ["clipboard"] },
    { name: "split-button", title: "Split button", description: "A main action joined to a menu of close alternatives, plus a button group.", use: "an action with a common default and a few variations.", keywords: ["button group", "dropdown button"] },
    { name: "hold-button", title: "Hold button", description: "A button that fills while held before it acts.", use: "destructive actions that should not need a dialog.", avoid: "actions that can be undone; act right away and offer Undo.", keywords: ["hold to confirm", "long press", "delete"] },
    { name: "slide-to-confirm", title: "Slide to confirm", description: "A handle dragged across a track, with pending and done states.", use: "payments and other commitments, mostly on phones.", keywords: ["swipe to pay", "slide"] },
    { name: "reactions", title: "Reactions", description: "Emoji counts with rolling numbers and a springy picker.", use: "quick responses to messages and posts.", keywords: ["emoji", "like"] },
    { name: "theme-toggle", title: "Theme toggle", description: "Light, dark and system, remembered between visits.", use: "letting people choose a theme.", keywords: ["dark mode", "appearance"] },
    { name: "like-button", title: "Like button", description: "A heart that pops, with a rolling count.", use: "liking or saving one thing.", avoid: "several kinds of response; use reactions.", keywords: ["heart", "favorite"] },
    { name: "status-button", title: "Status button", description: "A button that goes from label to progress to result, changing width as it moves.", use: "saving, sending and publishing.", avoid: "actions that open something; use button.", keywords: ["loading button", "stateful button", "async"] },
    { name: "gooey-menu", title: "Gooey menu", description: "Actions that pull out of one round button like drops of ink.", use: "two to four quick actions floating over content.", avoid: "long lists; use menu.", keywords: ["fab", "speed dial", "liquid"] },
    { name: "swipe-actions", title: "Swipe actions", description: "A row that slides aside to show its actions.", use: "archive and delete in lists on phones.", keywords: ["swipe to delete", "list row"] },
  ],
};
