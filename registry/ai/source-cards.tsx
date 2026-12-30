"use client";
import { type ComponentProps } from "react";
import { GlobeIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type SourceCardsProps = Omit<ComponentProps<"div">, keyof SourceCardsData> & SourceCardsData;
type SourceCardsData = { sources: { title: string; site: string; href: string; excerpt?: string }[] };
export function SourceCards({ sources, className, ...props }: SourceCardsProps) {
  return (
    <div
      data-slot="source-cards"
      className={cn("grid w-full max-w-md grid-cols-2 gap-2 text-[13px] wrap-anywhere", className)}
      {...props}
    >
      {sources.map((s, i) => (
        <a
          href={s.href}
          key={s.href}
          className="min-w-0 rounded-xl border bg-card p-3 shadow-xs transition-colors hover:border-foreground/25"
        >
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <GlobeIcon className="size-3 shrink-0" />
            {s.site}
            <span className="ms-auto tabular-nums">{i + 1}</span>
          </span>
          <span className="mt-3 block font-medium">{s.title}</span>
          <span className="mt-1 block text-xs leading-5 text-muted-foreground">{s.excerpt}</span>
        </a>
      ))}
    </div>
  );
}
