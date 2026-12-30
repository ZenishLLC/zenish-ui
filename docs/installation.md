---
title: Installation
description: Set up a project and add your first component.
section: Start
order: 2
---

You need a project with React 19 and Tailwind CSS v4. Items are added with the [shadcn CLI](https://ui.shadcn.com/docs/cli), which works with Next.js, Vite and most other React setups.

## 1. Prepare the project

Skip this step if your project already has a `components.json`. Otherwise, run this in the project folder:

```bash
npx shadcn@latest init
```

It works out your framework and creates `components.json`, which tells the CLI where files go.

## 2. Add the theme

```bash
npx shadcn@latest add ZenishLLC/zenish-ui/theme
```

This adds the color, shadow, corner and motion tokens to your global stylesheet. Do it once per project. It sets the same variable names as shadcn/ui, so components you already have take on the new look too.

## 3. Add what you need

```bash
npx shadcn@latest add ZenishLLC/zenish-ui/button ZenishLLC/zenish-ui/data-table
```

Anything an item builds on is added with it, including npm packages. Then import it like any other file in your project:

```tsx
import { Button } from "@/components/ui/button";

export function SaveBar() {
  return <Button>Save changes</Button>;
}
```

## Where files go

| Kind | Folder |
| --- | --- |
| Components | `components/ui` |
| Agent interfaces | `components/ai` |
| Charts | `components/charts` |
| Blocks | `components/blocks` |
| Helpers | `lib` and `hooks` |

## Dark mode

Add the class `dark` to the `<html>` element and every item switches. The [theme toggle](https://zenishllc.github.io/zenish-ui/components/theme-toggle/) does this for you and remembers the choice.

## Fonts

Items use whatever font your app sets. The examples on this site use Hanken Grotesk for text and Geist Mono for code.

## If something goes wrong

- **The components have no colors.** The theme is missing. Run step 2, then check that your layout imports the stylesheet named in `components.json`.
- **The CLI asks to overwrite a file.** You already have a file with that name. Add `--diff` to the command to see what would change first.
- **The CLI cannot reach GitHub.** Many installs in a short time can hit GitHub's limit for people who are not signed in. Sign in with `gh auth login`, or use the [hosted registry](registry.md) instead.
