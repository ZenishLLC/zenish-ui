---
name: zenish-ui
description: Build React interfaces with Zenish UI components, charts, agent interfaces and full screens. Use when creating or changing any UI in a React and Tailwind CSS v4 project, before writing a component by hand.
---

# Zenish UI

Zenish UI items are source files you install into the project and own. They need React 19, Tailwind CSS v4 and a `components.json` (run `npx shadcn@latest init` if it is missing).

## Workflow

1. Search [catalog.md](catalog.md) for what you need. It lists every item with when to use it. Prefer a block over assembling a screen, and a component over writing markup.
2. Install the theme once per project: `npx shadcn@latest add ZenishLLC/zenish-ui/theme`
   To change the accent from blue, also install `theme-blue`, `theme-jade`, `theme-persimmon`, `theme-plum`, `theme-graphite`.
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
4. Separate with space first, then a hairline, then a surface. A list is one card with dividers, not a stack of cards. Do not put a bordered box inside a card.
5. Surfaces have three levels: `bg-background` for the page, `bg-tray` for a recessed group, `bg-card` for a raised surface.
6. Color is rare. `primary` is ink and marks the one main action in a view. `control` is what switches and checkboxes wear when they are on. `brand` marks links, focus and data. Selected rows and chips use ink or `bg-foreground/5`, not a tint.
7. Show status as a dot and plain text: `<Badge dot tone="success">Paid</Badge>`. Leave a badge out when the heading, the number or the column already says it.
8. Give a card one key figure at most. Put related figures in a `StatGroup`, and skip counts the list below already shows.
9. Put facts that repeat on every row in aligned columns, not in a line of fragments joined by dots.
10. Use an icon only where it is faster than the word: navigation, file types, actions with no label. No icon tiles above headings.
11. A subtitle must add something the title does not. Otherwise leave it out.
12. Body text is 14px (`text-sm`), secondary text 13px or 12px. Use weight 500 for labels and titles. Avoid uppercase eyebrow labels.
13. Use one side margin inside a card: `px-(--pad)`. Text, dividers, rows and buttons all line up with it. Leave 24 to 40px between sections of a page.
14. Nested corners are concentric: the inner radius is the outer radius minus the padding between them.
15. Animate with `motionPresets` from `@/lib/motion`, and honor `useReducedMotion()`. Motion explains a change; it never loops for decoration beside text people read.
16. Changing numbers use `tabular-nums`. Loading states keep the size of what they replace.
17. Every icon-only control has an `aria-label`. Every field has a label.
18. Write logical classes (`ms-2`, `pe-3`, `text-start`) so right-to-left layouts work.
19. Buttons name their action: "Save changes", not "Submit". Errors say what happened and how to fix it.
