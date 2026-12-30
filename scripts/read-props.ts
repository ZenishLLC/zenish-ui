/**
 * Reads the props of every exported component from its source, for the site and
 * the Markdown docs. Nothing is written by hand, so the reference cannot drift.
 */
import { parseSync } from "oxc-parser";

export type Prop = { name: string; type: string; required: boolean; fallback?: string; description?: string };
export type Source = { label: string; href?: string; item?: string };
export type ComponentApi = { name: string; description?: string; props: Prop[]; /** What the remaining props come from. */ extends: Source[] };
export type Api = { components: ComponentApi[]; types: { name: string; code: string }[] };

// The tree is walked by shape, so a loose node type is enough here.
type Node = { type: string; start: number; end: number; [key: string]: unknown };
type Module = { path: string; code: string; comments: { value: string; start: number; end: number }[]; types: Map<string, Node>; starts: Map<string, number>; variants: Map<string, Node>; imports: Map<string, { from: string; name: string }>; functions: { name: string; node: Node; start: number }[] };

/** Meanings that hold for every item, used when a prop has no comment of its own. */
const shared: Record<string, string> = {
  className: "Classes for the root element. Best kept to layout, such as width and margin.",
  children: "What goes inside.",
  value: "The current value, when you control it.",
  defaultValue: "The starting value, when you do not control it.",
  onValueChange: "Called with the new value.",
  open: "Whether it is open, when you control it.",
  defaultOpen: "Whether it starts open.",
  onOpenChange: "Called when it opens or closes.",
  disabled: "Turns off interaction.",
  loading: "Shows the loading state.",
  "aria-label": "Name read by screen readers.",
};

const charts: Record<string, string> = {
  data: "The rows to draw.",
  series: "What to draw: the field to read, its label and, if you like, its color.",
  index: "The field that names each row, such as the month.",
  format: "How values read. Pass a function for anything the names do not cover.",
  height: "Height in pixels. The width follows the container.",
  showLegend: "Shows the legend.",
  showGrid: "Shows the grid lines.",
  emptyMessage: "Shown in place of the chart when there is no data.",
};

const modules = new Map<string, Module>();
const squash = (text: string) => text.replace(/\/\*\*?[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/^\| /, "").replace(/;? \}/g, " }").trim();
const child = (node: Node, key: string) => node[key] as Node | undefined;
const list = (node: Node, key: string) => (node[key] as Node[] | undefined) ?? [];
const nameOf = (node?: Node) => (node ? ((node.name ?? node.value) as string) : "");

function parse(path: string, code: string): Module {
  const found = modules.get(path);
  if (found) return found;
  const result = parseSync(path, code, { range: false });
  const module: Module = { path, code, comments: result.comments, types: new Map(), starts: new Map(), variants: new Map(), imports: new Map(), functions: [] };
  for (const statement of (result.program as unknown as { body: Node[] }).body) {
    if (statement.type === "ImportDeclaration") {
      for (const specifier of list(statement, "specifiers")) module.imports.set(nameOf(child(specifier, "local")), { from: nameOf(child(statement, "source")), name: nameOf(child(specifier, "imported") ?? child(specifier, "local")) });
      continue;
    }
    const exported = statement.type === "ExportNamedDeclaration";
    const node = exported ? child(statement, "declaration") : statement;
    if (!node) continue;
    if (node.type === "TSTypeAliasDeclaration" || node.type === "TSInterfaceDeclaration") {
      module.types.set(nameOf(child(node, "id")), node);
      module.starts.set(nameOf(child(node, "id")), statement.start);
    }
    if (node.type === "VariableDeclaration") {
      for (const declaration of list(node, "declarations")) {
        const init = child(declaration, "init");
        const id = nameOf(child(declaration, "id"));
        if (init?.type === "CallExpression" && nameOf(child(init, "callee")) === "cva") module.variants.set(id, init);
        // Parts passed straight through from Base UI, such as DrawerTrigger.
        if (exported && init?.type === "MemberExpression" && /^[A-Z][a-z]/.test(id)) module.functions.push({ name: id, node: init, start: statement.start });
      }
    }
    if (exported && node.type === "FunctionDeclaration") module.functions.push({ name: nameOf(child(node, "id")), node, start: statement.start });
  }
  modules.set(path, module);
  return module;
}

/** The doc comment that ends right before `start`. */
function comment(module: Module, start: number) {
  const before = module.comments.findLast((entry) => entry.end <= start && entry.value.startsWith("*"));
  if (!before || module.code.slice(before.end, start).trim()) return undefined;
  return before.value.replace(/^\s*\*+ ?/gm, "").replace(/\s+/g, " ").trim() || undefined;
}

type Found = { props: Map<string, Prop>; extends: Map<string, Source>; mentions: Set<string> };

function property(object: Node | undefined, name: string) {
  return child(list(object ?? ({} as Node), "properties").find((entry) => nameOf(child(entry, "key")) === name) ?? ({} as Node), "value");
}

export function createReader(sources: Map<string, { path: string; code: string }>) {
  /** Says where inherited props come from: an element, a Base UI part or another item. */
  function origin(module: Module, text: string): Source {
    const element = /^"(\w+)"$/.exec(text)?.[1];
    if (element) return { label: `<${element}>` };
    const [, root = text, part = ""] = /^typeof (\w+)(\.\w+)?$/.exec(text) ?? [];
    const imported = module.imports.get(root);
    const base = imported?.from.match(/^@base-ui\/react\/(.+)$/)?.[1];
    if (base) return { label: `Base UI ${imported!.name}${part}`, href: `https://base-ui.com/react/components/${base}` };
    const item = imported?.from.match(/^@\/components\/\w+\/(.+)$/)?.[1];
    return { label: `${imported?.name ?? root}${part}`, ...(item ? { item } : {}) };
  }

  /** Follows a type name to where it is declared, across items when needed. */
  function locate(module: Module, name: string): { module: Module; node: Node } | undefined {
    const own = module.types.get(name);
    if (own) return { module, node: own };
    const from = module.imports.get(name)?.from.match(/^@\/.*\/([^/]+)$/)?.[1];
    const source = from ? sources.get(from) : undefined;
    if (!source) return undefined;
    return locate(parse(source.path, source.code), name);
  }

  /** Short unions read better spelled out than as a type name. */
  function spell(module: Module, node: Node, mentions: Set<string>): string {
    if (node.type === "TSTypeReference") {
      const name = nameOf(child(node, "typeName"));
      const target = locate(module, name);
      const body = target ? (child(target.node, "typeAnnotation") ?? target.node) : undefined;
      if (target && body?.type === "TSUnionType" && list(body, "types").every((part) => part.type === "TSLiteralType")) return squash(target.module.code.slice(body.start, body.end));
    }
    collect(module, node, mentions);
    return squash(module.code.slice(node.start, node.end));
  }

  /** Remembers the named types a prop uses, so their shape can be shown too. */
  function collect(module: Module, node: unknown, mentions: Set<string>) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return void node.forEach((entry) => collect(module, entry, mentions));
    const at = node as Node;
    if (at.type === "TSTypeReference") {
      const name = nameOf(child(at, "typeName"));
      if (locate(module, name)) mentions.add(name);
    }
    for (const [key, value] of Object.entries(at)) if (key !== "type" && typeof value === "object") collect(module, value, mentions);
  }

  function read(module: Module, node: Node | undefined, found: Found, depth = 0): void {
    if (!node || depth > 8) return;
    const next = (to?: Node, where = module) => read(where, to, found, depth + 1);
    switch (node.type) {
      case "TSParenthesizedType":
        return next(child(node, "typeAnnotation"));
      case "TSIntersectionType":
        return list(node, "types").forEach((part) => next(part));
      case "TSUnionType": {
        // Each form of the component adds its own props. One missing anywhere is optional.
        const forms = list(node, "types").map((part) => {
          const form: Found = { props: new Map(), extends: found.extends, mentions: found.mentions };
          read(module, part, form, depth + 1);
          return form.props;
        });
        for (const [index, form] of forms.entries()) {
          for (const [name, prop] of form) {
            const other = found.props.get(name);
            const everywhere = forms.every((entry) => entry.get(name)?.required);
            if (!other || index === 0) found.props.set(name, { ...prop, required: everywhere });
            else if (!other.type.split(" | ").includes(prop.type)) found.props.set(name, { ...other, type: `${other.type} | ${prop.type}`, required: everywhere, description: other.description ?? prop.description });
          }
        }
        return;
      }
      case "TSInterfaceDeclaration":
        return list(child(node, "body")!, "body").forEach((member) => add(module, member, found));
      case "TSTypeAliasDeclaration":
        return next(child(node, "typeAnnotation"));
      case "TSTypeLiteral":
        return list(node, "members").forEach((member) => add(module, member, found));
      case "TSTypeReference": {
        const name = nameOf(child(node, "typeName"));
        const args = list(child(node, "typeArguments") ?? ({} as Node), "params");
        if (name === "Omit" || name === "Pick" || name === "Partial" || name === "Readonly") {
          const inner: Found = { props: new Map(), extends: found.extends, mentions: found.mentions };
          read(module, args[0], inner, depth + 1);
          const keys = new Set([...(args[1] ? module.code.slice(args[1].start, args[1].end) : "").matchAll(/["']([^"']+)["']/g)].map((match) => match[1]!));
          for (const [key, prop] of inner.props) {
            if (name === "Omit" && keys.has(key)) continue;
            if (name === "Pick" && !keys.has(key)) continue;
            found.props.set(key, name === "Partial" ? { ...prop, required: false } : prop);
          }
          return;
        }
        if (name === "VariantProps") {
          const config = module.variants.get(nameOf(child(args[0]!, "exprName")));
          const options = config ? list(config, "arguments")[1] : undefined;
          const defaults = property(options, "defaultVariants");
          for (const variant of list(property(options, "variants") ?? ({} as Node), "properties")) {
            const key = nameOf(child(variant, "key"));
            const names = list(child(variant, "value")!, "properties").map((entry) => nameOf(child(entry, "key")));
            const chosen = property(defaults, key);
            const flag = names.every((entry) => entry === "true" || entry === "false");
            found.props.set(key, { name: key, type: flag ? "boolean" : names.map((entry) => `"${entry}"`).join(" | "), required: false, ...(chosen ? { fallback: squash(module.code.slice(chosen.start, chosen.end)) } : {}) });
          }
          return;
        }
        if (name === "ComponentProps" || name === "HTMLMotionProps" || name === "ComponentPropsWithoutRef") {
          const from = origin(module, squash(module.code.slice(args[0]!.start, args[0]!.end)));
          found.extends.set(from.label, from);
          return;
        }
        const target = locate(module, name);
        if (!target) return;
        // Props of another item are documented on its own page.
        if (target.module !== module && /^registry\/(ui|ai|charts|blocks)\//.test(target.module.path) && name.endsWith("Props")) {
          const label = name.replace(/Props$/, "");
          return void found.extends.set(label, { label, item: target.module.path.match(/([^/]+)\.tsx?$/)![1]! });
        }
        return next(target.node, target.module);
      }
    }
  }

  function add(module: Module, member: Node, found: Found) {
    if (member.type !== "TSPropertySignature" && member.type !== "TSMethodSignature") return;
    const name = nameOf(child(member, "key"));
    const note = child(member, "typeAnnotation");
    const type = note && member.type === "TSPropertySignature" ? child(note, "typeAnnotation") : undefined;
    found.props.set(name, { name, type: type ? spell(module, type, found.mentions) : "function", required: !member.optional, description: comment(module, member.start) });
  }

  return function readProps(name: string): Api {
    const source = sources.get(name)!;
    const module = parse(source.path, source.code);
    const mentions = new Set<string>();
    const meanings: Record<string, string> = { ...shared, ...(source.path.startsWith("registry/charts/") ? charts : {}), ...(source.code.includes("aria-label={label}") ? { label: "Name read by screen readers." } : {}) };
    const components = module.functions.map(({ name: title, node, start }) => {
      const found: Found = { props: new Map(), extends: new Map(), mentions };
      if (node.type === "MemberExpression") {
        const from = origin(module, `typeof ${module.code.slice(node.start, node.end)}`);
        return { name: title, description: comment(module, start), props: [], extends: [from] };
      }
      const param = list(node, "params")[0];
      const pattern = param?.type === "AssignmentPattern" ? child(param, "left") : param;
      read(module, child(child(pattern ?? ({} as Node), "typeAnnotation") ?? ({} as Node), "typeAnnotation"), found);
      for (const entry of list(pattern ?? ({} as Node), "properties")) {
        const value = child(entry, "value");
        const prop = found.props.get(nameOf(child(entry, "key")));
        const right = value?.type === "AssignmentPattern" ? child(value, "right") : undefined;
        if (!prop || !right) continue;
        const text = squash(module.code.slice(right.start, right.end));
        // Sample data makes long defaults. The type already says what goes there.
        found.props.set(prop.name, { ...prop, required: false, ...(text.length <= 48 ? { fallback: text } : {}) });
      }
      const props = [...found.props.values()].map((prop) => ({ ...prop, description: prop.description ?? meanings[prop.name] }));
      props.sort((a, b) => Number(b.required) - Number(a.required) || Number(a.name === "className") - Number(b.name === "className"));
      return { name: title, description: comment(module, start), props, extends: [...found.extends.values()] };
    });

    const types: Api["types"] = [];
    const queue = [...mentions];
    for (const type of queue) {
      const target = locate(module, type);
      if (!target || types.some((entry) => entry.name === type)) continue;
      const nested = new Set<string>();
      collect(target.module, target.node, nested);
      for (const more of nested) if (!queue.includes(more)) queue.push(more);
      types.push({ name: type, code: target.module.code.slice(target.node.start, target.node.end).replace(/^export /, "") });
    }
    return { components: components.filter((entry) => entry.props.length || entry.extends.length || entry.description), types };
  };
}
