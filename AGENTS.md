# Working on Zenish UI

Zenish UI is a library of React components people and coding agents install as source. Quality bar: every item should look finished, answer every interaction, and work with a keyboard, a screen reader and a phone.

## Layout

| Path | Holds |
| --- | --- |
| `registry/ui` | Base components and micro-interactions |
| `registry/ai` | Chat and agent interfaces |
| `registry/charts` | Charts, drawn as SVG |
| `registry/blocks` | Full sections and screens built from the above |
| `registry/lib`, `registry/hooks` | Shared helpers |
| `registry/demos/<name>.tsx` | One default-exported demo per item |
| `registry/meta/<category>.ts` | Title, description and "use it for" per item |
| `registry/meta/rules.md` | Design rules, also published in `llms.txt` |
| `registry/styles/zenish.css` | The only source of tokens |
| `src` | The gallery site |

`registry.json` is generated. Run `pnpm registry` and commit the result.

## Adding an item

1. Create `registry/<kind>/<name>.tsx`, `registry/demos/<name>.tsx` and an entry in `registry/meta/<category>.ts`.
2. Import only through `@/components/...`, `@/lib/...` and `@/hooks/...`. Dependencies are read from imports.
3. Run `pnpm verify <name>`. It runs types, lint, tests and the build side by side, then shoots light and dark at desktop and phone width. Look at the images in `.shots/`.
4. After changing imports or the registry build, run `scripts/try-install.sh <name>`. It installs into a fresh app the way a reader would.

## Code rules

- Follow `registry/meta/rules.md`. The build fails on raw palette colors, `any`, and a missing demo or metadata entry.
- Reuse what exists. Popups use `popupSurface` and `itemSurface` from `menu`; fields use `fieldSurface` and `fieldFocus` from `input`.
- Use Base UI for anything with focus, dismissal or roving-keyboard behavior. Do not hand-roll it.
- Accept `className` and spread the remaining props onto the root. Set `data-slot` on the root.
- Take data through props with a typed shape. Keep sample data in the demo, except in blocks, where a default prop may hold it so the block renders on its own.
- Support controlled and uncontrolled use when an item holds a value: `value`, `defaultValue`, `onValueChange`.
- Prefer CSS transitions. Use Motion for layout changes, gestures, springs and exits. Honor `useReducedMotion()`.
- Clean up timers, listeners and animation frames. Do not start timers or read the clock during render.
- Render the same markup on the server and the first client pass: no `Math.random()` or `Date.now()` in render.
- Target 40 to 200 lines per item. A comment explains why, never what.

## Demo rules

- Show the item in a believable moment with real content, not "Lorem ipsum" or "Item 1".
- Fit a 520 by 400 frame. Blocks fill the page and must work from 360px up.
- Use plain sample names and companies. Never use a real company's logo or a real person.

## Original work only

Other libraries are fine for judging scope and quality. Never copy or port their source, text or artwork, whether paid or free.

## Commits

Author every commit as `Lin <linzeng4b@gmail.com>`.
