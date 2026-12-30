import Link from "next/link";
import { cn } from "@/lib/utils";
import { frameHeight } from "../lib/frames";
import { opensInGallery } from "../lib/open-demo";
import { itemHref } from "../lib/menu";
import type { SearchItem } from "../lib/search";
import { Demo } from "./demo";
import { OpenThumb, PageThumb } from "./page-thumb";

/** The demo is live: people can use a component before opening its page. */
export function GalleryCard({ item, category }: { item: SearchItem; category: string }) {
  return (
    <article className="group/card flex flex-col rounded-2xl border border-border bg-card p-1 shadow-xs transition-shadow duration-300 hover:shadow-md">
      <div className={cn("shrink-0 grow overflow-hidden rounded-[calc(var(--radius-2xl)-5px)] bg-tray", item.page ? "relative basis-64" : "relative isolate grid min-w-0 grid-cols-[minmax(0,1fr)] place-items-center p-4", !item.page && frameHeight(item.name, category))}>
        {item.page ? <PageThumb name={item.name} title={item.title} /> : opensInGallery(item.name) ? <OpenThumb name={item.name} title={item.title} /> : <Demo name={item.name} />}
      </div>
      <Link href={itemHref(item.name)} prefetch={false} className="block rounded-xl px-3 py-2.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
        <span className="block font-medium">{item.title}</span>
        <span className="line-clamp-2 text-[13px] text-pretty text-muted-foreground">{item.description}</span>
      </Link>
    </article>
  );
}
