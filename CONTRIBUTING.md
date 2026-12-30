# Contributing

Thanks for helping. Small fixes can go straight to a pull request. For a new item or a change in behavior, open an issue first so we can agree on the shape.

## Set up

You need Node 24 and pnpm.

```bash
pnpm install
pnpm exec playwright install --only-shell chromium
pnpm dev                          # the site at localhost:3000
```

## Make a change

[AGENTS.md](AGENTS.md) explains how the repository is laid out, what a new item needs and the code rules. It is written for people and coding agents alike.

```bash
pnpm verify button dialog         # types, lint, tests, build, then screenshots of these items
pnpm verify /docs/                # the same for a page of the site
pnpm verify                       # every item
```

Look at the images in `.shots/` before you open the pull request, and commit the regenerated `registry.json` and `skills/`.

## Original work only

Only send work you wrote or have the right to share. Do not copy or port source, text or artwork from other libraries, whether paid or free. Say so in the pull request if something needs credit.

## Report a problem

[Open an issue](https://github.com/ZenishLLC/zenish-ui/issues/new/choose) with the item's name, what you did, what happened and your browser. A small example helps most.

Your contributions are shared under the [MIT license](LICENSE).
