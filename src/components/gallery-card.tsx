import Link from "next/link";
import type { CatalogItem } from "../lib/catalog";
import { Demo } from "./demo";
import { PageThumb } from "./page-thumb";

/** The demo is live: people can use a component before opening its page. */
export function GalleryCard({ item }: { item: CatalogItem }) {
  const page = item.kind === "blocks" || item.wide;
  return (
    <article className="group/card flex flex-col rounded-2xl border border-border bg-card p-1 shadow-xs transition-shadow duration-300 hover:shadow-md">
      <div className={page ? "relative h-64 overflow-hidden rounded-[14px] bg-tray" : "relative isolate grid h-64 min-w-0 grid-cols-[minmax(0,1fr)] place-items-center overflow-hidden rounded-[14px] bg-tray p-4"}>
        {page ? <PageThumb name={item.name} title={item.title} /> : <Demo name={item.name} />}
      </div>
      <Link href={`/components/${item.name}`} className="block rounded-xl px-3 py-2.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
        <span className="block font-medium">{item.title}</span>
        <span className="line-clamp-2 text-[13px] text-pretty text-muted-foreground">{item.description}</span>
      </Link>
    </article>
  );
}
