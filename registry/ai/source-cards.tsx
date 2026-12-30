"use client";
import { type ComponentProps } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type SourceCardsProps = Omit<ComponentProps<"div">, keyof SourceCardsData> & SourceCardsData;
type SourceCardsData = { sources: { title: string; site: string; href: string; excerpt?: string }[] };
export function SourceCards({ sources, className, ...props }: SourceCardsProps) {
  return (
    <Card
      data-slot="source-cards"
      className={cn("w-full max-w-md divide-y text-sm wrap-anywhere", className)}
      {...props}
    >
      {sources.map((s, i) => (
        <a
          href={s.href}
          key={s.href}
          className="group min-w-0 px-(--pad) py-4"
        >
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {s.site}
            <span className="ms-auto tabular-nums">{i + 1}</span>
          </span>
          <span className="mt-1.5 block font-medium group-hover:underline">{s.title}</span>
          <span className="mt-0.5 block text-[13px] leading-5 text-muted-foreground">{s.excerpt}</span>
        </a>
      ))}
    </Card>
  );
}
