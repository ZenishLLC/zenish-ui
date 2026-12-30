<p align="center">
  <a href="https://zenishllc.github.io/zenish-ui/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/preview-dark.png">
      <img src="assets/preview-light.png" width="960" alt="A wall of Zenish UI components: a prompt box, charts, a calendar, a weather card, a concert ticket and a list of agents">
    </picture>
  </a>
</p>

# Zenish UI

Open source React components, charts, agent interfaces and full screens that your coding agent can install by name. You get the source, so everything is yours to change.

**[See it live](https://zenishllc.github.io/zenish-ui/)** · [Components](https://zenishllc.github.io/zenish-ui/components/) · [Agents](https://zenishllc.github.io/zenish-ui/agents/) · [Charts](https://zenishllc.github.io/zenish-ui/charts/) · [Blocks](https://zenishllc.github.io/zenish-ui/blocks/) · [Docs](https://zenishllc.github.io/zenish-ui/docs/)

- **Broad.** Buttons to data tables, 46 charts, chat and agent interfaces, and complete screens.
- **One look.** Quiet surfaces, soft depth, small dense type and springy motion, in light and dark.
- **Made for agents.** Every item says what it is for, and what to use instead when it does not fit.
- **Accessible.** Built on Base UI. Every example is checked for contrast, names, roles and phone layout.

## Quick start

You need React 19, Tailwind CSS v4 and a `components.json` (`npx shadcn@latest init`).

```bash
# Tokens for color, depth, corners and motion. Once per project.
npx shadcn@latest add ZenishLLC/zenish-ui/theme

# Any item, with everything it builds on.
npx shadcn@latest add ZenishLLC/zenish-ui/button ZenishLLC/zenish-ui/data-table
```

The [installation guide](docs/installation.md) covers setup, dark mode and common problems.

## Set up your agent

```bash
npx shadcn@latest add ZenishLLC/zenish-ui/skill
```

This adds a Claude Code skill with the full [catalog](skills/zenish-ui/catalog.md) and design rules. Point any other agent at [llms.txt](https://zenishllc.github.io/zenish-ui/llms.txt), or use the shadcn MCP server. See [Coding agents](docs/coding-agents.md).

## Guides

[Theming](docs/theming.md) · [Animation](docs/animation.md) · [Forms](docs/forms.md) · [Charts](docs/charts.md) · [Agent interfaces](docs/agent-interfaces.md) · [Blocks](docs/blocks.md) · [Accessibility](docs/accessibility.md) · [Registry](docs/registry.md) · [Updating](docs/updating.md)

## Built with

React 19, Tailwind CSS v4, [Base UI](https://base-ui.com), [Motion](https://motion.dev), [D3](https://d3js.org) scales and shapes, and [Lucide](https://lucide.dev) icons. See [credits](CREDITS.md).

## Contribute

Bug reports, fixes and new items are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
