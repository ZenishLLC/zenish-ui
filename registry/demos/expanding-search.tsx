"use client";

import { FilterIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ExpandingSearch } from "@/components/ui/expanding-search";

export default function ExpandingSearchDemo() {
  return (
    <div className="flex w-full max-w-96 items-center gap-1 rounded-full border border-border bg-card p-1.5 ps-4 shadow-sm">
      <span className="me-auto truncate font-medium">Recipes</span>
      <ExpandingSearch aria-label="Search recipes" placeholder="Soup, lemon, 20 minutes" width={200} />
      <Button size="icon" shape="pill" variant="ghost" aria-label="Filter"><FilterIcon /></Button>
      <Button size="icon" shape="pill" aria-label="New recipe"><PlusIcon /></Button>
    </div>
  );
}
