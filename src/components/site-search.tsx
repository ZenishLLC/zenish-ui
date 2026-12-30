"use client";

import { SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { CommandPalette, type CommandGroup } from "@/components/ui/command-palette";
import { Kbd } from "@/components/ui/kbd";
import { guideHref, guideMenu, itemHref, menu } from "../lib/menu";
import type { SearchCategory } from "../lib/search";

export function SiteSearch() {
  const router = useRouter();
  const [detail, setDetail] = useState<SearchCategory[]>();
  // Titles work at once. Descriptions and synonyms arrive with the first sign of interest.
  const warm = () => void import("../lib/search").then((module) => setDetail(module.search));
  const groups = useMemo<CommandGroup[]>(() => {
    const extra = new Map(detail?.flatMap((category) => category.items.map((item) => [item.name, item] as const)));
    return [
      ...menu.map((category) => ({
        label: category.title,
        items: category.items.map((item) => ({
          id: item.name,
          label: item.title,
          hint: extra.get(item.name)?.description,
          keywords: [item.name, extra.get(item.name)?.use ?? "", ...(extra.get(item.name)?.keywords ?? [])],
          onSelect: () => router.push(itemHref(item.name)),
        })),
      })),
      {
        label: "Guides",
        items: guideMenu.map((guide) => ({ id: `guide-${guide.slug}`, label: guide.title, hint: guide.description, keywords: ["docs", "guide"], onSelect: () => router.push(guideHref(guide.slug)) })),
      },
    ];
  }, [detail, router]);
  return (
    <CommandPalette
      placeholder="Search components, charts, blocks and guides"
      onOpenChange={(open) => open && warm()}
      trigger={
        <Button variant="outline" onPointerEnter={warm} onFocus={warm} className="text-muted-foreground max-sm:size-8 max-sm:px-0 sm:w-44 sm:justify-start lg:w-52">
          <SearchIcon />
          <span className="max-sm:sr-only">Search</span>
          <Kbd keys={["⌘", "K"]} className="ms-auto max-sm:hidden" />
        </Button>
      }
      groups={groups}
    />
  );
}
