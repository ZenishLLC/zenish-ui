"use client";

import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Tab, Tabs, TabsList, TabsPanel } from "@/components/ui/tabs";
import { itemHref } from "../lib/menu";
import { asset } from "../lib/site";

export type Shown = { name: string; tab: string; title: string; description: string };

/** Full screens in live frames. Each loads the first time it is opened. */
export function BlockShowcase({ items }: { items: Shown[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [current, setCurrent] = useState(items[0]!.name);
  const [seen, setSeen] = useState([items[0]!.name]);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: "500px" });
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <Tabs
      ref={box}
      value={current}
      onValueChange={(next) => {
        setCurrent(next as string);
        setSeen((all) => (all.includes(next as string) ? all : [...all, next as string]));
      }}
      className="min-w-0 gap-4"
    >
      <TabsList variant="pill" aria-label="Screens" className="-ms-1">
        {items.map((item) => (
          <Tab key={item.name} value={item.name}>{item.tab}</Tab>
        ))}
      </TabsList>
      {items.map((item) => (
        <TabsPanel key={item.name} value={item.name} keepMounted className="rounded-3xl border border-border bg-card p-1.5 shadow-lg data-hidden:hidden">
          <div className="h-[620px] overflow-hidden rounded-[calc(var(--radius-3xl)-7px)] bg-tray sm:h-[720px]">
            {near && seen.includes(item.name) ? <iframe src={asset(`/preview/${item.name}/`)} title={`${item.title}, live`} className="size-full border-0" /> : null}
          </div>
          <Link href={itemHref(item.name)} className="group/more mt-1 flex items-center justify-between gap-4 rounded-[calc(var(--radius-3xl)-7px)] px-3.5 py-2.5 text-[13px] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
            <span className="min-w-0">
              <span className="font-medium">{item.title}</span> <span className="text-muted-foreground max-sm:hidden">{item.description}</span>
            </span>
            <ArrowRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-out group-hover/more:translate-x-0.5 rtl:-scale-x-100" />
          </Link>
        </TabsPanel>
      ))}
    </Tabs>
  );
}
