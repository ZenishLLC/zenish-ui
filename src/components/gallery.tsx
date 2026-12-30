"use client";

import { SearchIcon } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, InputGroup } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { search } from "../lib/search";
import { GalleryCard } from "./gallery-card";

/** Live previews of the given categories, with a filter over names, uses and synonyms. */
export function Gallery({ categories }: { categories: readonly string[] }) {
  const [query, setQuery] = useState("");
  const words = useDeferredValue(query).toLowerCase().trim().split(/\s+/).filter(Boolean);
  const shown = search
    .filter((category) => categories.includes(category.slug))
    .map((category) => ({
      ...category,
      items: category.items.filter((item) => {
        const text = [item.name, item.title, item.description, item.use, category.title, ...item.keywords].join(" ").toLowerCase();
        return words.every((word) => text.includes(word));
      }),
    }))
    .filter((category) => category.items.length);
  const total = shown.reduce((sum, category) => sum + category.items.length, 0);
  return (
    <>
      <div className="sticky top-14 z-20 -mx-4 border-b border-border bg-background/85 px-4 py-3 backdrop-blur-lg sm:-mx-6 sm:px-6">
        <div className="flex items-center gap-3">
          <InputGroup leading={<SearchIcon />} trailing={<span className="pe-1.5 text-xs tabular-nums" role="status">{total} items</span>} className="max-w-md">
            <Input type="search" aria-label="Filter items" placeholder="Filter by name or what you need" value={query} onValueChange={setQuery} />
          </InputGroup>
        </div>
        {categories.length > 1 ? <nav aria-label="Categories" className="mt-2.5 flex gap-1 overflow-x-auto [scrollbar-width:none]">
          {shown.map((category) => (
            <a key={category.slug} href={`#${category.slug}`} className="shrink-0 rounded-full px-2.5 py-1 text-[13px] text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
              {category.title} <span className="tabular-nums">{category.items.length}</span>
            </a>
          ))}
        </nav> : null}
      </div>
      {shown.length === 0 ? <EmptyState className="py-24" icon={<SearchIcon />} title={`Nothing matches “${query}”`} description="Try a simpler word, such as table, chat or date." /> : null}
      {shown.map((category) => (
        <section key={category.slug} id={category.slug} className={cn("scroll-mt-32", categories.length > 1 ? "pt-14" : "pt-8")}>
          {categories.length > 1 ? (
            <>
              <h2 className="text-xl font-medium tracking-tight">{category.title}</h2>
              <p className="mt-0.5 mb-6 text-muted-foreground">{category.description}</p>
            </>
          ) : (
            <h2 className="sr-only">{category.title}</h2>
          )}
          <div className={cn("grid gap-x-4 gap-y-9 sm:grid-cols-2", !category.items.every((item) => item.page) && "lg:grid-cols-3")}>
            {category.items.map((item) => (
              <GalleryCard key={item.name} item={item} category={category.slug} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
