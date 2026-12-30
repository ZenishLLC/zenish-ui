"use client";
import { type ComponentProps } from "react";
import { SearchIcon, ArrowUpRightIcon } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type WebSearchProps = Omit<ComponentProps<"div">, keyof WebSearchData> & WebSearchData;
type WebSearchData = {
  query: string;
  results: { title: string; href: string; snippet: string }[];
  searching?: boolean;
};
export function WebSearch({ query, results, searching, className, ...props }: WebSearchProps) {
  return (
    <Card data-slot="web-search" className={cn("w-full max-w-md divide-y text-sm wrap-anywhere", className)} {...props}>
      <div className="flex items-center gap-2 px-(--pad) py-4 text-muted-foreground">
        {searching ? <Spinner /> : <SearchIcon className="size-4" />}
        {query}
      </div>
      {results.map((r) => (
        <a key={r.href} href={r.href} className="group block px-(--pad) py-3.5">
          <span className="flex items-center gap-1.5 font-medium group-hover:underline">
            {r.title}
            <ArrowUpRightIcon className="ms-auto size-3.5 text-muted-foreground" />
          </span>
          <span className="mt-1 block text-[13px] text-muted-foreground">{r.snippet}</span>
        </a>
      ))}
    </Card>
  );
}
