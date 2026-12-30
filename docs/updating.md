---
title: Updating
description: See what changed in an item and take the parts you want.
section: Reference
order: 12
---

The code in your project is yours, so nothing changes until you ask.

## See what changed

```bash
npx shadcn@latest add ZenishLLC/zenish-ui/button --diff
```

This compares your copy with the current version and changes nothing.

## Take the new version

```bash
npx shadcn@latest add ZenishLLC/zenish-ui/button --overwrite
```

This replaces your copy, including any edits you made. Commit first, then use your diff to bring your edits back.

## If you changed the file

Ask your coding agent to merge instead:

> Run the diff for button from Zenish UI. Bring in the upstream fixes and keep our changes.

## Making updates easy

- Keep your changes small, or wrap the component in your own instead of editing it.
- Style through variants, props and tokens before you change classes inside a file.
- Watch the [repository](https://github.com/ZenishLLC/zenish-ui) on GitHub to hear about changes.
