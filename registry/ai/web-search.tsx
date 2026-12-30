"use client";
import { type ComponentProps } from "react";
import { SearchIcon, ArrowUpRightIcon } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export type WebSearchProps = Omit<ComponentProps<"div">, keyof WebSearchData> & WebSearchData;
type WebSearchData = {
  query: string;
  results: { title: string; href: string; snippet: string }[];
  searching?: boolean;
};
export function WebSearch({ query, results, searching, className, ...props }: WebSearchProps) {
  return (
    <div data-slot="web-search" className={cn("w-full max-w-sm min-w-0 text-sm wrap-anywhere", className)} {...props}>
      <div className="flex items-center gap-2 rounded-full bg-foreground/5 px-3 py-2">
        {searching ? <Spinner /> : <SearchIcon className="size-4" />}
        {query}
      </div>
      {results.map((r) => (
        <a key={r.href} href={r.href} className="group block px-2 pt-4">
          <span className="flex items-center gap-1.5 font-medium group-hover:underline">
            {r.title}
            <ArrowUpRightIcon className="size-3" />
          </span>
          <span className="mt-1 block text-[13px] text-muted-foreground">{r.snippet}</span>
        </a>
      ))}
    </div>
  );
}
