---
title: Introduction
description: What Zenish UI is, what is in it and how it fits into your project.
section: Start
order: 1
---

Zenish UI is a set of React components, charts, agent interfaces and full screens. You add an item by name, its source lands in your project, and from then on it is your code.

There is no package to import and no version to keep in step. If a button needs to work differently, open the file and change it.

[Overview dashboard](https://zenishllc.github.io/zenish-ui/components/dashboard-overview/ "demo")

## What is in it

- [Components](https://zenishllc.github.io/zenish-ui/components/): buttons, forms, navigation, overlays, tables and motion.
- [Charts](https://zenishllc.github.io/zenish-ui/charts/): everyday charts such as lines and bars, and rarer ones such as sankeys and order books.
- [Agent interfaces](https://zenishllc.github.io/zenish-ui/agents/): chat, tool calls, approvals, traces and controls for long runs.
- [Blocks](https://zenishllc.github.io/zenish-ui/blocks/): dashboards, app screens and marketing sections that already work together.

## How it is built

Every item is styled with Tailwind CSS v4 and reads its colors, corners and shadows from CSS variables. [Base UI](https://base-ui.com) handles focus, keyboard and dismissal. [Motion](https://motion.dev) handles springs and layout changes.

Items share one look because they share one set of tokens. Change a token and all of them follow. See [Theming](theming.md).

## Made for coding agents

A coding agent works best when it can tell which piece to use and how. So every item says what it is for and what to use instead when it does not fit, and each has a Markdown page with its props, an example and the full source. See [Coding agents](coding-agents.md).

## What it costs

Nothing. Zenish UI is open source under the [MIT license](https://github.com/ZenishLLC/zenish-ui/blob/main/LICENSE), for personal and commercial work.
