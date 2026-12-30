---
title: Theming
description: Change the accent, corners and colors for every item at once.
section: Customize
order: 4
---

Every item reads its look from CSS variables in your global stylesheet. Change one and the whole library follows.

## Accents

Blue is the default. Try another here, and this page changes with it.

[Accents](https://zenishllc.github.io/zenish-ui/docs/theming/ "accents")

## Your own colors

Set the variables after the theme in your stylesheet. Give `brand` one value for light and a lighter one for dark, so text on it stays readable.

```css
:root {
  --brand: oklch(0.5 0.12 165);       /* selection, focus and links */
  --ring: var(--brand);
  --primary: oklch(0.225 0.007 264);  /* the main action */
}

.dark {
  --brand: oklch(0.76 0.13 165);
}
```

## Corners

One variable drives every corner. Small parts scale down from it, so nested corners stay in line.

```css
:root {
  --radius: 0.5rem;
}
```

## The tokens

| Token | Used for |
| --- | --- |
| `background` | The page |
| `tray` | A recessed group |
| `card`, `popover` | Raised surfaces and popups |
| `primary` | The one main action in a view |
| `brand`, `ring` | Selection, links and focus |
| `muted-foreground` | Secondary text |
| `success`, `warning`, `destructive` | Status, never decoration |
| `chart-1` to `chart-5` | Chart colors, in order |

Names follow shadcn/ui, so existing themes and components work together. Zenish UI adds `tray`, `brand`, `success` and `warning`.

## In your own components

The tokens are Tailwind colors, so your own markup can match.

```tsx
export function Notice() {
  return <p className="rounded-xl border border-border bg-card p-4 text-muted-foreground shadow-sm">Exports run every night.</p>;
}
```
