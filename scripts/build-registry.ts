/**
 * Builds every machine-readable output from the source tree:
 *   registry.json          GitHub registry (committed)
 *   skills/zenish-ui/*     agent skill (committed)
 *   public/r/*.json        hosted shadcn registry
 *   public/llms.txt, public/docs/*.md   agent docs
 *   public/docs/*.md also covers the guides in docs/
 *   src/generated/*        site data: catalog, props, search index and demo imports
 * Dependencies are read from imports, so metadata can never drift from code.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import postcss, { type ChildNode, type Container } from "postcss";
import { categories } from "../registry/meta/index.ts";
import { presets, presetVars } from "../registry/meta/themes.ts";
import type { ItemMeta } from "../registry/meta/types.ts";
import { createReader, type Api } from "./read-props.ts";

const root = join(import.meta.dirname, "..");
const GITHUB = "ZenishLLC/zenish-ui";
const HOMEPAGE = "https://zenishllc.github.io/zenish-ui";
const check = process.argv.includes("--check");
const problems: string[] = [];

type Kind = "ui" | "ai" | "charts" | "blocks" | "lib" | "hooks";
const types: Record<Kind, string> = {
  ui: "registry:ui",
  ai: "registry:component",
  charts: "registry:component",
  blocks: "registry:block",
  lib: "registry:lib",
  hooks: "registry:hook",
};
const targets: Partial<Record<Kind, string>> = {
  ai: "components/ai",
  charts: "components/charts",
  blocks: "components/blocks",
};

const read = (path: string) => readFileSync(join(root, path), "utf8");
const outputs = new Map<string, string>();
const emit = (path: string, body: string) => outputs.set(path, body.endsWith("\n") ? body : `${body}\n`);
const json = (value: unknown) => JSON.stringify(value, null, 2);

const sources = new Map<string, { kind: Kind; path: string; code: string }>();
for (const kind of Object.keys(types) as Kind[]) {
  const dir = join(root, "registry", kind);
  if (!existsSync(dir)) continue;
  for (const file of readdirSync(dir).sort()) {
    if (!/\.tsx?$/.test(file)) continue;
    const name = file.replace(/\.tsx?$/, "");
    const path = `registry/${kind}/${file}`;
    const clash = sources.get(name);
    if (clash) problems.push(`"${name}" exists twice: ${clash.path} and ${path}`);
    sources.set(name, { kind, path, code: read(path) });
  }
}

const pkg = JSON.parse(read("package.json")) as { dependencies: Record<string, string>; devDependencies: Record<string, string> };
/** Packages without bundled types need their @types package in the reader's project too. */
const typesFor = (npm: string[]) => npm.map((name) => `@types/${name}`).filter((name) => pkg.devDependencies[name]);
const builtin = new Set(["react", "react-dom", "next"]);

function scan(code: string, where: string) {
  const npm = new Set<string>();
  const local = new Set<string>();
  for (const [, spec] of code.matchAll(/(?:^(?:import|export)\b[^"';]*?\bfrom\s*|^import\s*|\bimport\(\s*)["']([^"']+)["']/gm)) {
    if (!spec) continue;
    const own = /^@\/(components\/(?:ui|ai|charts|blocks)|lib|hooks)\/(.+)$/.exec(spec);
    if (own?.[2]) {
      if (!sources.has(own[2])) problems.push(`${where} imports missing item ${spec}`);
      local.add(own[2]);
      continue;
    }
    if (spec.startsWith(".") || spec.startsWith("@/")) {
      problems.push(`${where} must import through @/components, @/lib or @/hooks, not ${spec}`);
      continue;
    }
    const name = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]!;
    if (builtin.has(name)) continue;
    if (!pkg.dependencies[name]) problems.push(`${where} imports ${name}, which is not in package.json`);
    npm.add(name);
  }
  return { npm: [...npm].sort(), local: [...local].sort() };
}

/** House rules a type checker cannot see. */
function audit(name: string, kind: Kind, code: string, path: string) {
  if (kind === "lib" || kind === "hooks") return;
  const palette = /\b(?:bg|text|border|ring|fill|stroke|from|via|to|shadow|outline)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d+/;
  const hit = palette.exec(code);
  if (hit) problems.push(`${path} uses the raw color ${hit[0]}. Use a theme token.`);
  if (/\b(useState|useEffect|useRef|onClick|motion\/react|@base-ui)/.test(code) && !/^["']use client["']/.test(code)) {
    problems.push(`${path} is interactive but does not start with "use client"`);
  }
  // Before the page is ready, a form without a method puts everything typed into the address bar.
  if (/<form\b(?![^>]*\bmethod=)/.test(code) && !/role="search"/.test(code)) problems.push(`${path} has a form without method="post"`);
  if (/:\s*any\b|as any\b/.test(code)) problems.push(`${path} uses any`);
  if (!existsSync(join(root, "registry/demos", `${name}.tsx`))) problems.push(`${name} has no demo in registry/demos`);
}

const meta = new Map<string, ItemMeta & { category: string }>();
for (const category of categories) {
  for (const item of category.items) {
    if (meta.has(item.name)) problems.push(`${item.name} is listed twice in registry/meta`);
    if (!sources.has(item.name)) problems.push(`${item.name} is listed in ${category.slug} but has no source file`);
    meta.set(item.name, { ...item, category: category.slug });
  }
}

const describe = (name: string) => {
  const source = sources.get(name)!;
  const info = meta.get(name);
  const deps = scan(source.code, source.path);
  if (!info && source.kind !== "lib" && source.kind !== "hooks") problems.push(`${source.path} has no entry in registry/meta`);
  audit(name, source.kind, source.code, source.path);
  return { name, ...source, ...deps, info };
};
const items = [...sources.keys()].sort().map(describe);

function themeItem() {
  const vars = { theme: {} as Record<string, string>, light: {} as Record<string, string>, dark: {} as Record<string, string> };
  const css: Record<string, unknown> = {};
  const walk = (node: Container<ChildNode>) => {
    const out: Record<string, unknown> = {};
    node.each((child) => {
      if (child.type === "decl") out[child.prop] = child.important ? `${child.value} !important` : child.value;
      if (child.type === "rule") out[child.selector.replace(/\s+/g, " ")] = walk(child);
      if (child.type === "atrule") out[`@${child.name} ${child.params}`.trim()] = walk(child as Container<ChildNode>);
    });
    return out;
  };
  postcss.parse(read("registry/styles/zenish.css")).each((node) => {
    if (node.type === "rule" || (node.type === "atrule" && node.name === "theme")) {
      const bucket = node.type === "atrule" ? vars.theme : node.selector === ".dark" ? vars.dark : vars.light;
      node.each((d) => {
        if (d.type === "decl") bucket[d.prop.slice(2)] = d.value;
      });
    } else if (node.type === "atrule" && node.nodes) {
      css[`@${node.name} ${node.params}`.trim()] = walk(node as Container<ChildNode>);
    }
  });
  return {
    name: "theme",
    type: "registry:theme",
    title: "Theme",
    description: "Zenish color, depth, radius and motion tokens for light and dark. Install once per app, before any component.",
    cssVars: vars,
    css,
  };
}

function registryItem(item: (typeof items)[number], address: (name: string) => string, inline: boolean) {
  const target = targets[item.kind];
  const file = item.path.split("/").at(-1)!;
  return {
    name: item.name,
    type: types[item.kind],
    title: item.info?.title ?? item.name,
    description: item.info?.description ?? "Shared helper used by Zenish components.",
    ...(item.npm.length ? { dependencies: item.npm } : {}),
    ...(typesFor(item.npm).length ? { devDependencies: typesFor(item.npm) } : {}),
    ...(item.local.length ? { registryDependencies: item.local.map(address) } : {}),
    files: [
      {
        path: item.path,
        type: types[item.kind],
        ...(target ? { target: `${target}/${file}` } : {}),
        ...(inline ? { content: item.code } : {}),
      },
    ],
    ...(item.info ? { categories: [item.info.category] } : {}),
  };
}

const theme = themeItem();
const presetItems = presets.map((preset) => ({
  name: `theme-${preset.name}`,
  type: "registry:theme",
  title: `${preset.title} accent`,
  description: `Changes the accent to ${preset.title.toLowerCase()}. Install after the theme.`,
  cssVars: { light: presetVars(preset.light), dark: presetVars(preset.dark) },
}));
const accentList = presets.map((preset) => "`theme-" + preset.name + "`").join(", ");
const skillFiles = ["SKILL.md", "catalog.md"];
const skill = (inline: boolean) => ({
  name: "skill",
  type: "registry:item",
  title: "Agent skill",
  description: "Teaches a coding agent the Zenish catalog and design rules. Installs to .claude/skills/zenish-ui.",
  files: skillFiles.map((file) => ({
    path: `skills/zenish-ui/${file}`,
    type: "registry:file",
    target: `~/.claude/skills/zenish-ui/${file}`,
    ...(inline ? { content: outputs.get(`skills/zenish-ui/${file}`) } : {}),
  })),
});
const rules = read("registry/meta/rules.md").trim();
const add = (name: string) => `npx shadcn@latest add ${GITHUB}/${name}`;
emit(
  "skills/zenish-ui/SKILL.md",
  `---
name: zenish-ui
description: Build React interfaces with Zenish UI components, charts, agent interfaces and full screens. Use when creating or changing any UI in a React and Tailwind CSS v4 project, before writing a component by hand.
---

# Zenish UI

Zenish UI items are source files you install into the project and own. They need React 19, Tailwind CSS v4 and a \`components.json\` (run \`npx shadcn@latest init\` if it is missing).

## Workflow

1. Search [catalog.md](catalog.md) for what you need. It lists every item with when to use it. Prefer a block over assembling a screen, and a component over writing markup.
2. Install the theme once per project: \`${add("theme")}\`
   To change the accent from blue, also install ${accentList}.
3. Install items by name, several at a time: \`${add("button")} ${GITHUB}/dialog\`. Anything they build on is installed too.
4. Read the installed file before using it. Its exported types are the API. Do not guess props.
5. To see an item first, run \`npx shadcn@latest view ${GITHUB}/button\`.
6. Run the app and look at the result in light and dark, and at 360px wide.
7. Blocks start with sample data and may show success without a handler. Pass real data, connect every callback and check the result before calling it done.

Files land in \`components/ui\`, \`components/ai\`, \`components/charts\` and \`components/blocks\`. If a file already exists, review the diff before overwriting it.

## Rules

${rules}
`,
);
emit(
  "skills/zenish-ui/catalog.md",
  [
    "# Zenish UI catalog",
    "",
    `Install any item with \`${add("<name>")}\`.`,
    "",
    ...categories
      .filter((c) => c.items.length)
      .flatMap((c) => [
        `## ${c.title}`,
        "",
        ...c.items.map((i) => `- **${i.name}**: ${i.description} Use it for ${i.use.replace(/\.$/, "")}.${i.avoid ? ` Not for ${i.avoid.replace(/\.$/, "")}.` : ""}`),
        "",
      ]),
  ].join("\n"),
);
emit(
  "registry.json",
  json({
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "zenish",
    homepage: HOMEPAGE,
    items: [theme, ...presetItems, skill(false), ...items.map((i) => registryItem(i, (n) => `${GITHUB}/${n}`, false))],
  }),
);

const itemSchema = "https://ui.shadcn.com/schema/registry-item.json";
emit("public/r/theme.json", json({ $schema: itemSchema, ...theme }));
for (const preset of presetItems) emit(`public/r/${preset.name}.json`, json({ $schema: itemSchema, ...preset }));
emit("public/r/skill.json", json({ $schema: itemSchema, ...skill(true) }));
for (const item of items) {
  emit(`public/r/${item.name}.json`, json({ $schema: itemSchema, ...registryItem(item, (n) => `@zenish/${n}`, true) }));
}
emit(
  "public/r/registry.json",
  json({
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "zenish",
    homepage: HOMEPAGE,
    items: [theme, ...presetItems, skill(false), ...items.map((i) => registryItem(i, (n) => `@zenish/${n}`, false))],
  }),
);

const listed = items.filter((i) => i.info);
const readProps = createReader(sources);
const api: Record<string, Api> = Object.fromEntries(listed.map((item) => [item.name, readProps(item.name)]));
const cell = (text: string) => text.replaceAll("|", "\\|");

/** The props reference as Markdown, for agents that read the docs instead of the source. */
function propsMarkdown({ components, types }: Api) {
  if (!components.length) return [];
  return [
    "## Props",
    "",
    ...components.flatMap((component) => [
      `### ${component.name}`,
      "",
      ...(component.description ? [component.description, ""] : []),
      ...(component.props.length
        ? [
            "| Prop | Type | Default | Notes |",
            "| --- | --- | --- | --- |",
            ...component.props.map((prop) => `| \`${prop.name}\`${prop.required ? " (required)" : ""} | \`${cell(prop.type)}\` | ${prop.fallback ? `\`${cell(prop.fallback)}\`` : ""} | ${cell(prop.description ?? "")} |`),
            "",
          ]
        : []),
      ...(component.extends.length ? [`${component.props.length ? "Also takes" : "Takes"} the props of ${component.extends.map((from) => (from.href ? `[${from.label}](${from.href})` : from.item ? `[${from.label}](${from.item}.md)` : `\`${from.label}\``)).join(" and ")}.`, ""] : []),
    ]),
    ...(types.length ? ["### Types", "", "```ts", types.map((type) => type.code).join("\n\n"), "```", ""] : []),
  ];
}

for (const item of listed) {
  const demo = join(root, "registry/demos", `${item.name}.tsx`);
  const info = item.info!;
  emit(
    `public/docs/${item.name}.md`,
    [
      `# ${info.title}`,
      "",
      info.description,
      "",
      `- Use it for: ${info.use}`,
      ...(info.avoid ? [`- Not for: ${info.avoid}`] : []),
      `- Install: \`${add(item.name)}\``,
      ...(item.npm.length ? [`- Packages: ${item.npm.join(", ")}`] : []),
      ...(item.local.length ? [`- Also installs: ${item.local.join(", ")}`] : []),
      "",
      "## Example",
      "",
      "```tsx",
      existsSync(demo) ? readFileSync(demo, "utf8").trim() : "",
      "```",
      "",
      ...propsMarkdown(api[item.name]!),
      "## Source",
      "",
      "```tsx",
      item.code.trim(),
      "```",
    ].join("\n"),
  );
}

/** Guides live in docs/ with a small header. Order in the file name's header is order in the menu. */
const guides = readdirSync(join(root, "docs"))
  .filter((file) => file.endsWith(".md"))
  .map((file) => {
    const slug = file.replace(/\.md$/, "");
    const [, head = "", body = ""] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(read(`docs/${file}`)) ?? [];
    const field = (name: string) => new RegExp(`^${name}: (.+)$`, "m").exec(head)?.[1]?.trim() ?? "";
    for (const name of ["title", "description", "section", "order"]) if (!field(name)) problems.push(`docs/${file} has no ${name} in its header`);
    if (sources.has(slug)) problems.push(`docs/${file} has the same name as an item`);
    for (const match of body.matchAll(/ZenishLLC\/zenish-ui\/([a-z0-9-]+)|zenish-ui\/components\/([a-z0-9-]+)|@zenish\/([a-z0-9-]+)/g)) {
      const name = match[1] ?? match[2] ?? match[3];
      if (name && !meta.has(name) && !["theme", "skill", ...presetItems.map((preset) => preset.name)].includes(name) && !/^(issues|discussions|blob|edit)$/.test(name)) problems.push(`docs/${file} mentions ${name}, which does not exist`);
    }
    return { slug, title: field("title"), description: field("description"), section: field("section"), order: Number(field("order")), body: body.trim() };
  })
  .sort((a, b) => a.order - b.order);
for (const guide of guides) emit(`public/docs/${guide.slug}.md`, `# ${guide.title}\n\n${guide.description}\n\n${guide.body.replace(/ "(?:demo|accents)"\)/g, ")")}`);

emit(
  "public/llms.txt",
  [
    "# Zenish UI",
    "",
    "> Open source React components, charts, agent interfaces and full blocks. Each item is source you own, styled with Tailwind v4 tokens and built on Base UI and Motion.",
    "",
    "## Setup",
    "",
    `1. Install the theme once: \`${add("theme")}\``,
    `2. Add items by name: \`${add("button")}\`. Anything they build on is installed too.`,
    "",
    "## Rules",
    "",
    ...rules.split("\n"),
    "",
    "## Guides",
    "",
    ...guides.map((guide) => `- [${guide.title}](docs/${guide.slug}.md): ${guide.description}`),
    "",
    ...categories.filter((c) => c.items.length).flatMap((c) => [
      `## ${c.title}`,
      "",
      ...c.items.map((i) => `- [${i.name}](docs/${i.name}.md): ${i.description} Use it for ${i.use.replace(/\.$/, "")}.`),
      "",
    ]),
  ].join("\n"),
);

emit(
  "src/generated/catalog.json",
  json(
    categories.filter((c) => c.items.length).map((c) => ({
      slug: c.slug,
      title: c.title,
      description: c.description,
      items: c.items.map((i) => {
        const found = items.find((x) => x.name === i.name);
        return { ...i, kind: found?.kind, npm: found?.npm ?? [], local: found?.local ?? [], path: found?.path };
      }),
    })),
  ),
);
// Every example in the guides is a full module, so the type checker reads them too.
for (const guide of guides) {
  for (const [i, [, code]] of [...guide.body.matchAll(/```tsx\n([\s\S]*?)```/g)].entries()) emit(`src/generated/examples/${guide.slug}-${i + 1}.tsx`, code!);
}
emit("src/generated/api.json", JSON.stringify(api));
emit("src/generated/guides.json", json(guides));
emit("src/generated/guide-menu.json", json(guides.map(({ slug, title, description, section }) => ({ slug, title, description, section }))));
// The menu ships on every page, so it carries names only. Search text loads when it is needed.
emit("src/generated/menu.json", JSON.stringify(categories.map((c) => ({ slug: c.slug, title: c.title, items: c.items.map((i) => ({ name: i.name, title: i.title })) }))));
emit(
  "src/generated/search.json",
  JSON.stringify(
    categories.map((c) => ({
      slug: c.slug,
      title: c.title,
      description: c.description,
      items: c.items.map((i) => ({ name: i.name, title: i.title, description: i.description, use: i.use, keywords: i.keywords ?? [], page: sources.get(i.name)?.kind === "blocks" || !!i.wide })),
    })),
  ),
);
emit(
  "src/generated/demos.ts",
  [
    "// Generated by scripts/build-registry.ts. Do not edit.",
    'import type { ComponentType } from "react";',
    "",
    "export const demos: Record<string, () => Promise<Record<string, ComponentType>>> = {",
    ...listed
      .filter((i) => existsSync(join(root, "registry/demos", `${i.name}.tsx`)))
      .map((i) => `  "${i.name}": () => import("@/demos/${i.name}") as never,`),
    "};",
  ].join("\n"),
);

if (problems.length) {
  console.error(`Registry has ${problems.length} problem(s):\n${[...new Set(problems)].map((p) => `  - ${p}`).join("\n")}`);
  process.exit(1);
}
if (check) {
  const stale = [...outputs.keys()].filter((path) => /^(registry\.json|skills\/)/.test(path) && (existsSync(join(root, path)) ? read(path) : "") !== outputs.get(path));
  if (stale.length) {
    console.error(`${stale.join(", ")} out of date. Run pnpm registry.`);
    process.exit(1);
  }
} else {
  for (const dir of ["public/r", "public/docs", "src/generated"]) rmSync(join(root, dir), { recursive: true, force: true });
  for (const [path, body] of outputs) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), body);
  }
}
console.log(`${listed.length} items in ${categories.length} categories, ${items.length - listed.length} helpers. ${relative(process.cwd(), root) || "."}`);
