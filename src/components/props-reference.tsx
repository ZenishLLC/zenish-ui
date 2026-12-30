import Link from "next/link";
import type { ReactNode } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Api, ComponentApi, Source } from "../../scripts/read-props";
import { itemHref } from "../lib/menu";
import { Code } from "./code";

const linkStyle = "text-brand underline decoration-brand/35 underline-offset-4 hover:decoration-brand";
const mono = "font-mono text-xs/5";

/** Comments in the source use backticks for code. */
export function withCode(text: string): ReactNode[] {
  return text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? <code key={i} className="font-mono text-[0.92em]">{part}</code> : part));
}

function From({ from }: { from: Source }) {
  if (from.item) return <Link href={itemHref(from.item)} className={linkStyle}>{from.label}</Link>;
  if (from.href) return <a href={from.href} className={linkStyle}>{from.label}</a>;
  return <code className="font-mono text-[0.92em]">{from.label}</code>;
}

function Inherits({ component }: { component: ComponentApi }) {
  return (
    <>
      {component.extends.map((from, i) => (
        <span key={from.label}>
          {i ? " and " : null}
          <From from={from} />
        </span>
      ))}
    </>
  );
}

/** Props of every part an item exports, read from its source at build time. */
export async function PropsReference({ api }: { api: Api }) {
  const documented = api.components.filter((component) => component.props.length);
  const plain = api.components.filter((component) => !component.props.length);
  return (
    <div className="flex min-w-0 flex-col gap-8">
      {documented.map((component) => (
        <section key={component.name} aria-label={`${component.name} props`} className="min-w-0">
          {api.components.length > 1 ? <h3 className="font-mono text-[13px] font-medium">{component.name}</h3> : null}
          {component.description ? <p className="mt-1 text-[13px]/5.5 text-pretty text-muted-foreground">{withCode(component.description)}</p> : null}
          <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
            <Table className="[&_td]:h-auto [&_td]:py-2.5 [&_td]:align-top [&_td]:whitespace-normal">
              <TableHeader>
                <TableRow>
                  <TableHead>Prop</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="max-sm:hidden">Default</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {component.props.map((prop) => (
                  <TableRow key={prop.name}>
                    <TableCell className="min-w-44 max-w-72">
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <code className={`${mono} font-medium text-foreground`}>{prop.name}</code>
                        {prop.required ? <span className="text-xs text-muted-foreground">required</span> : null}
                      </span>
                      {prop.description ? <span className="mt-0.5 block text-[13px]/5 text-pretty text-muted-foreground">{withCode(prop.description)}</span> : null}
                    </TableCell>
                    <TableCell className="min-w-40">
                      <code className={`${mono} text-muted-foreground wrap-anywhere`}>{prop.type}</code>
                      {prop.fallback ? <span className="mt-1 block text-xs text-muted-foreground sm:hidden">Default <code className="font-mono">{prop.fallback}</code></span> : null}
                    </TableCell>
                    <TableCell className="max-sm:hidden">{prop.fallback ? <code className={`${mono} text-muted-foreground ${prop.fallback.length > 20 ? "wrap-anywhere" : "whitespace-nowrap"}`}>{prop.fallback}</code> : null}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {component.extends.length ? <p className="mt-2 text-[13px] text-muted-foreground">Also takes the props of <Inherits component={component} />.</p> : null}
        </section>
      ))}
      {plain.length ? (
        <section aria-label="Other parts">
          {documented.length ? <h3 className="mb-2 text-[13px] font-medium">Other parts</h3> : null}
          <ul className="divide-y divide-border rounded-2xl border border-border bg-card text-[13px] shadow-xs">
            {plain.map((component) => (
              <li key={component.name} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 px-3.5 py-2.5">
                <code className={`${mono} font-medium`}>{component.name}</code>
                <span className="text-pretty text-muted-foreground">
                  {component.description ? <>{withCode(component.description)} </> : null}
                  {component.extends.length ? <>Takes the props of <Inherits component={component} />.</> : null}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {api.types.length ? (
        <section aria-label="Types" className="min-w-0">
          <h3 className="mb-3 text-[13px] font-medium">Types</h3>
          <Code lang="ts" code={api.types.map((type) => type.code).join("\n\n")} />
        </section>
      ) : null}
    </div>
  );
}
