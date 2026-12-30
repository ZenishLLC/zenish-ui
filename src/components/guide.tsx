import Link from "next/link";
import type { ReactNode } from "react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { CopyButton } from "@/components/ui/copy-button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { findItem, isPage } from "../lib/catalog";
import { guideHref, itemHref } from "../lib/menu";
import { asset, siteUrl } from "../lib/site";
import { Code } from "./code";
import { Command } from "./command";
import { Demo } from "./demo";
import { LookPicker } from "./look-picker";
import { PageThumb } from "./page-thumb";

type HastNode = { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: HastNode[] };
const textOf = (node?: HastNode): string => (node ? (node.value ?? node.children?.map(textOf).join("") ?? "") : "");
export const headingId = (text: string) => text.toLowerCase().replace(/^\d+\.\s*/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const linkStyle = "text-brand underline decoration-brand/35 underline-offset-4 hover:decoration-brand";

/** Guides use full addresses so they also work on GitHub. Here they become links within the site. */
function resolve(href: string) {
  const guide = /^([a-z-]+)\.md$/.exec(href)?.[1];
  if (guide) return { href: guideHref(guide), page: true };
  if (!href.startsWith(siteUrl)) return { href, page: false };
  const path = href.slice(siteUrl.length) || "/";
  return /\.\w+$/.test(path) ? { href: asset(path), page: false } : { href: path, page: true };
}

/** The live version of an item, in the middle of a guide. */
function DocsDemo({ name }: { name: string }) {
  const item = findItem(name)!;
  return (
    <figure className="my-2 overflow-hidden rounded-2xl border border-border bg-card p-1 shadow-xs">
      <div className={isPage(item) ? "relative h-80 overflow-hidden rounded-[calc(var(--radius-2xl)-5px)] bg-tray" : "relative isolate grid min-h-64 grid-cols-[minmax(0,1fr)] place-items-center overflow-hidden rounded-[calc(var(--radius-2xl)-5px)] bg-tray p-6 text-sm"}>
        {isPage(item) ? <PageThumb name={name} title={item.title} /> : <Demo name={name} />}
      </div>
      <figcaption className="px-3 py-2 text-[13px]">
        <Link href={itemHref(name)} className="text-muted-foreground transition-colors hover:text-foreground">{item.title}</Link>
      </figcaption>
    </figure>
  );
}

function components(): Components {
  let first = true;
  return {
    h2: ({ node, children }) => (
      <h2 id={headingId(textOf(node as HastNode))} className="mt-10 scroll-mt-20 text-xl font-medium tracking-tight">{children}</h2>
    ),
    h3: ({ children }) => <h3 className="mt-6 text-base font-medium">{children}</h3>,
    p: ({ node, children }) => {
      const only = (node as HastNode).children?.length === 1 ? (node as HastNode).children![0] : undefined;
      const mark = only?.tagName === "a" ? only.properties?.title : undefined;
      if (mark === "accents") return <LookPicker commands className="my-2 rounded-2xl border border-border bg-card p-4 shadow-xs" />;
      if (mark === "demo") return <DocsDemo name={String(only!.properties!.href).split("/").filter(Boolean).at(-1)!} />;
      return <p className="text-pretty">{children}</p>;
    },
    a: ({ href = "", children }) => {
      const target = resolve(href);
      return target.page ? <Link href={target.href} className={linkStyle}>{children}</Link> : <a href={target.href} className={linkStyle}>{children}</a>;
    },
    ul: ({ children }) => <ul className="flex list-disc flex-col gap-2 ps-5 marker:text-muted-foreground/60">{children}</ul>,
    ol: ({ children }) => <ol className="flex list-decimal flex-col gap-2 ps-5 marker:text-muted-foreground">{children}</ol>,
    li: ({ children }) => <li className="ps-1 text-pretty">{children}</li>,
    strong: ({ children }) => <strong className="font-medium">{children}</strong>,
    code: ({ children }) => <code className="rounded-md bg-foreground/[0.06] px-1.5 py-0.5 font-mono text-[0.85em] wrap-anywhere">{children}</code>,
    // Quotes hold text to send to an agent.
    blockquote: ({ node, children }) => (
      <div className="my-1 flex items-start gap-3 rounded-2xl bg-foreground/[0.065] py-2.5 ps-4 pe-2.5">
        <div className="min-w-0 flex-1">{children as ReactNode}</div>
        <CopyButton value={textOf(node as HastNode).trim()} aria-label="Copy prompt" />
      </div>
    ),
    pre: ({ node }) => {
      const code = (node as HastNode).children?.[0];
      const lang = String((code?.properties?.className as string[] | undefined)?.[0] ?? "").replace("language-", "") || "text";
      const text = textOf(code).trim();
      if (lang !== "bash") return <Code lang={lang} code={text} />;
      const choice = first;
      first = false;
      return <Command value={text} choice={choice} />;
    },
    table: ({ children }) => (
      <div className="my-1 overflow-hidden rounded-2xl border border-border bg-card text-sm shadow-xs [&_td]:whitespace-normal">
        <Table>{children}</Table>
      </div>
    ),
    thead: ({ children }) => <TableHeader>{children}</TableHeader>,
    tbody: ({ children }) => <TableBody>{children}</TableBody>,
    tr: ({ children }) => <TableRow>{children}</TableRow>,
    th: ({ children }) => <TableHead>{children}</TableHead>,
    td: ({ children }) => <TableCell>{children}</TableCell>,
  };
}

export function GuideBody({ body }: { body: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-4 text-[15px]/7">
      <Markdown remarkPlugins={[remarkGfm]} components={components()}>{body}</Markdown>
    </div>
  );
}
