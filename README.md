<img src="assets/icon.svg" width="56" height="56" alt="">

# Zenish UI

Open source React components, charts, agent interfaces and full screens that your coding agent can install by name. You get the source, so everything is yours to change.

- **Broad.** Buttons to data tables, 45 charts, chat and agent interfaces, and complete screens.
- **One look.** Quiet surfaces, soft depth, small dense type and springy motion, in light and dark.
- **Made for agents.** Every item says what it is for, and what to use instead when it does not fit.
- **Accessible.** Built on Base UI. Every example is checked for contrast, names, roles and phone layout.

## Quick start

You need React 19, Tailwind CSS v4 and a `components.json` (`npx shadcn@latest init`).

```bash
# Tokens for color, depth, radius and motion. Once per project.
npx shadcn@latest add ZenishLLC/zenish-ui/theme

# Any item, with everything it builds on.
npx shadcn@latest add ZenishLLC/zenish-ui/button ZenishLLC/zenish-ui/data-table
```

While this repository is private, sign in with `gh auth login` or set `GH_TOKEN` first. The CLI uses that access to read it.

## Set up your agent

```bash
npx shadcn@latest add ZenishLLC/zenish-ui/skill
```

This adds a Claude Code skill with the full [catalog](skills/zenish-ui/catalog.md) and design rules. Other agents can read `llms.txt` from the site, or the catalog directly.

## Built with

React 19, Tailwind CSS v4, [Base UI](https://base-ui.com), [Motion](https://motion.dev), [D3](https://d3js.org) scales and shapes, and [Lucide](https://lucide.dev) icons.

## Develop

```bash
pnpm install
pnpm dev                          # gallery at localhost:3000
pnpm verify button dialog         # types, lint, tests, build, then screenshots
pnpm verify                       # the same for every item
```

[AGENTS.md](AGENTS.md) explains how the repository is laid out and what a new item needs.

## License

[MIT](LICENSE)
