---
title: Accessibility
description: What is built in, how it is checked and what is left to you.
section: Build
order: 10
---

## What is built in

- **Keyboard.** Menus, dialogs, tabs, pickers and other complex controls use Base UI for focus and arrow keys. Focus is always visible.
- **Names.** Fields connect their label, description and error. Charts have a text name.
- **Announcements.** Toasts, copy confirmations and streamed replies are read out without moving focus.
- **Reduced motion.** Movement becomes instant when the system asks for it.
- **Phones.** Every example fits a 360 pixel wide screen without sideways scrolling.

## How it is checked

Every example is opened in a browser in light and dark on each change and checked with [axe](https://github.com/dequelabs/axe-core) for contrast, names and roles. A serious problem fails the build.

Automated checks find only part of what can go wrong. Items have not yet been tested with every screen reader, so please [report what you find](https://github.com/ZenishLLC/zenish-ui/issues).

## What is left to you

- Give every icon-only button an `aria-label`.
- Give every field a label, even when a placeholder seems clear enough.
- Check contrast again after changing colors.
- Use one `h1` per page, and keep headings in order around blocks.

## Right to left

Set the direction on the page and tell Base UI about it:

```tsx
import { DirectionProvider } from "@base-ui/react/direction-provider";
import type { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <DirectionProvider direction="rtl">{children}</DirectionProvider>
      </body>
    </html>
  );
}
```

Spacing, icons and sliding highlights flip with it.
