import Link from "next/link";
import { cn } from "@/lib/utils";
import { frameHeight } from "../lib/frames";
import { opensInGallery } from "../lib/open-demo";
import { itemHref } from "../lib/menu";
import type { SearchItem } from "../lib/search";
import { Demo } from "./demo";
import { OpenThumb, PageThumb } from "./page-thumb";

/** The demo is live: people can use a component before opening its page. Rows share a subgrid, so captions line up. */
export function GalleryCard({ item, category }: { item: SearchItem; category: string }) {
  // Pictures of whole pages and open popups cannot be used in place, so a click anywhere opens their page.
  const still = item.page || opensInGallery(item.name);
  return (
    <article className="group/card relative row-span-2 grid min-w-0 grid-rows-subgrid gap-y-3">
      {item.page ? (
        <div className="relative aspect-16/11 overflow-hidden rounded-2xl border border-border bg-background transition-colors duration-300 group-hover/card:border-foreground/25">
          <PageThumb name={item.name} title={item.title} />
        </div>
      ) : (
        <div className={cn("relative isolate grid min-w-0 grid-cols-[minmax(0,1fr)] place-items-center overflow-hidden rounded-2xl bg-tray p-4", frameHeight(item.name, category))}>
          {opensInGallery(item.name) ? <OpenThumb name={item.name} title={item.title} /> : <Demo name={item.name} />}
        </div>
      )}
      <Link href={itemHref(item.name)} prefetch={false} className={cn("block self-start rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring", still && "after:absolute after:inset-0")}>
        <span className="block font-medium underline-offset-4 group-hover/card:underline">{item.title}</span>
        <span className="mt-0.5 block max-w-md text-[13px] text-pretty text-muted-foreground">{item.description}</span>
      </Link>
    </article>
  );
}
