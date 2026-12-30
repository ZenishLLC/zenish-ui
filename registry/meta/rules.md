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
