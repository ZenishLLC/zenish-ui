"use client";

import { Accordion } from "@base-ui/react/accordion";
import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { itemHref, menu } from "../lib/menu";

/** Every item by category, with the open page's category unfolded. */
export function ComponentTree({ onNavigate }: { onNavigate?: () => void }) {
  const name = usePathname().split("/").filter(Boolean).at(-1);
  const current = menu.find((category) => category.items.some((item) => item.name === name));
  return (
    <Accordion.Root key={current?.slug} multiple defaultValue={current ? [current.slug] : []} className="flex flex-col gap-0.5">
      {menu.map((category) => (
        <Accordion.Item key={category.slug} value={category.slug}>
          <Accordion.Header>
            <Accordion.Trigger className="group/cat flex min-h-8 w-full cursor-default items-center gap-1.5 rounded-lg px-2 py-1 text-start text-[13px] font-medium outline-none hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
              <ChevronRightIcon className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ease-out group-data-panel-open/cat:rotate-90 rtl:-scale-x-100" />
              {category.title}
              <span className="ms-auto text-xs font-normal text-muted-foreground tabular-nums">{category.items.length}</span>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-250 ease-out data-ending-style:h-0 data-starting-style:h-0">
            <ul className="ms-3.5 border-s border-border py-1 ps-2">
              {category.items.map((item) => (
                <li key={item.name}>
                  <Link
                    href={itemHref(item.name)}
                    prefetch={false}
                    onClick={onNavigate}
                    aria-current={item.name === name ? "page" : undefined}
                    data-nav-active={item.name === name || undefined}
                    className="block truncate rounded-md px-2 py-1 text-[13px] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-accent aria-[current=page]:text-foreground"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}

export function ComponentNav() {
  const path = usePathname();
  useEffect(() => {
    const link = document.querySelector<HTMLElement>("[data-component-nav] [data-nav-active]");
    const box = link?.closest<HTMLElement>("[data-component-nav]");
    // Scrolls the list alone. scrollIntoView would move the page as well.
    if (link && box) box.scrollTop = link.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - box.clientHeight / 2;
  }, [path]);
  return (
    <nav data-component-nav aria-label="All items" className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-56 shrink-0 overflow-y-auto py-6 pe-3 [scrollbar-width:thin] lg:block">
      <ComponentTree />
    </nav>
  );
}
