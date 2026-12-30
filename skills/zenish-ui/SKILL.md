---
name: zenish-ui
description: Build React interfaces with Zenish UI components, charts, agent interfaces and full screens. Use when creating or changing any UI in a React and Tailwind CSS v4 project, before writing a component by hand.
---

# Zenish UI

Zenish UI items are source files you install into the project and own. They need React 19, Tailwind CSS v4 and a `components.json` (run `npx shadcn@latest init` if it is missing).

## Workflow

1. Search [catalog.md](catalog.md) for what you need. It lists every item with when to use it. Prefer a block over assembling a screen, and a component over writing markup.
2. Install the theme once per project: `npx shadcn@latest add ZenishLLC/zenish-ui/theme`
   To change the accent from blue, also install `theme-jade`, `theme-persimmon`, `theme-plum`, `theme-graphite`.
3. Install items by name, several at a time: `npx shadcn@latest add ZenishLLC/zenish-ui/button ZenishLLC/zenish-ui/dialog`. Anything they build on is installed too.
4. Read the installed file before using it. Its exported types are the API. Do not guess props.
5. To see an item first, run `npx shadcn@latest view ZenishLLC/zenish-ui/button`.
6. Run the app and look at the result in light and dark, and at 360px wide.
7. Blocks start with sample data and may show success without a handler. Pass real data, connect every callback and check the result before calling it done.

Files land in `components/ui`, `components/ai`, `components/charts` and `components/blocks`. If a file already exists, review the diff before overwriting it.

## Rules

1. Search the catalog before writing UI. If an item fits, install it instead of rebuilding it.
2. Style through variants and props first. Use `className` for layout (width, margin, grid placement), not to repaint a component.
3. Use theme tokens only: `bg-card`, `text-muted-foreground`, `border-border`. Never raw palette colors such as `bg-zinc-800`, and never a hex value.
4. Surfaces have three levels: `bg-background` for the page, `bg-tray` for a recessed group, `bg-card` for a raised surface. Do not put a card inside a card; put it in a tray.
5. `primary` is ink and marks the one main action in a view. `brand` marks selection, focus and links. Status colors carry status, never decoration.
6. Body text is 14px (`text-sm`), secondary text 13px or 12px. Use weight 500 for labels and titles. Avoid uppercase eyebrow labels.
7. Nested corners are concentric: the inner radius is the outer radius minus the padding between them.
8. Animate with `motionPresets` from `@/lib/motion`, and honor `useReducedMotion()`. Motion explains a change; it never loops for decoration beside text people read.
9. Changing numbers use `tabular-nums`. Loading states keep the size of what they replace.
10. Every icon-only control has an `aria-label`. Every field has a label.
11. Write logical classes (`ms-2`, `pe-3`, `text-start`) so right-to-left layouts work.
12. Buttons name their action: "Save changes", not "Submit". Errors say what happened and how to fix it.
