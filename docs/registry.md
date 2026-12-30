---
title: Registry
description: Two ways to install, pinned versions and the files behind them.
section: Reference
order: 11
---

Zenish UI is a [shadcn registry](https://ui.shadcn.com/docs/registry), so any tool that speaks that format can read it.

## From GitHub

The address is the repository and the item name. Nothing needs to be set up first.

```bash
npx shadcn@latest add ZenishLLC/zenish-ui/button
```

Add a branch, tag or commit after `#` to choose a version of that item:

```bash
npx shadcn@latest add ZenishLLC/zenish-ui/button#main
```

This pins the item you name. The items it builds on still come from the default branch.

## From this site

Add the registry to your project once, then use the short name.

```bash
npx shadcn@latest registry add @zenish=https://zenishllc.github.io/zenish-ui/r/{name}.json
```

```bash
npx shadcn@latest add @zenish/button
```

It holds the same files. It does not count toward GitHub's request limit, and the shadcn MCP server can search it.

## Look before you install

`view` prints an item's source, and `--dry-run` lists what `add` would write.

```bash
npx shadcn@latest view ZenishLLC/zenish-ui/button
```

```bash
npx shadcn@latest add ZenishLLC/zenish-ui/button --dry-run
```

## Files for tools

| Address | Holds |
| --- | --- |
| [`/llms.txt`](https://zenishllc.github.io/zenish-ui/llms.txt) | Setup, rules and every item, for agents |
| [`/docs/button.md`](https://zenishllc.github.io/zenish-ui/docs/button.md) | Props, example and source of one item |
| [`/r/registry.json`](https://zenishllc.github.io/zenish-ui/r/registry.json) | The index of every item |
| [`/r/button.json`](https://zenishllc.github.io/zenish-ui/r/button.json) | One item, ready to install |
