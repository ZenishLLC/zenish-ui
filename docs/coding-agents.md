---
title: Coding agents
description: Give Claude Code, Codex, Cursor and other agents the catalog and the design rules.
section: Start
order: 3
---

Agents write generic interfaces when they start from nothing. Give them a catalog to pick from and rules to follow, and the result looks designed.

## Claude Code

```bash
npx shadcn@latest add ZenishLLC/zenish-ui/skill
```

This adds a skill to `.claude/skills/zenish-ui` with the full catalog and the design rules. It loads by itself when a task involves an interface. Then ask for what you need:

> Add a billing page with the current plan, usage this month and past invoices.

## Other agents

Point any agent at [llms.txt](https://zenishllc.github.io/zenish-ui/llms.txt). It holds the setup steps, the rules, and every item with when to use it. A line in your `AGENTS.md` is enough:

```md
Build interfaces with Zenish UI. Before writing a component, read
https://zenishllc.github.io/zenish-ui/llms.txt and install the item that fits.
```

Every item also has a Markdown page with its props, an example and the full source, such as [button.md](https://zenishllc.github.io/zenish-ui/docs/button.md). On this site, **Copy prompt** on a component page gives you a ready-made instruction for that item.

## MCP

The shadcn MCP server lets an agent search and install items without leaving the chat. Add the Zenish registry to your project, then set up the server for your client:

```bash
npx shadcn@latest registry add @zenish=https://zenishllc.github.io/zenish-ui/r/{name}.json
```

```bash
npx shadcn@latest mcp init --client claude
```

Use `cursor`, `vscode`, `codex` or `opencode` in place of `claude` for those clients.

## From the terminal

Agents with a shell can search and read items without installing anything.

```bash
npx shadcn@latest search ZenishLLC/zenish-ui -q table
```

```bash
npx shadcn@latest view ZenishLLC/zenish-ui/data-table
```

## Getting better results

- **Name the job, not the parts.** "A page where admins approve refunds" gives an agent more to work with than "a table and two buttons".
- **Start from a block.** It is quicker to trim a finished screen than to assemble one.
- **Ask it to look.** Have the agent open the page in light and dark, and at phone width, before it says it is done.
