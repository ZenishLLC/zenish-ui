"use client";
import { type ComponentProps } from "react";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type InlineCitationsProps = Omit<ComponentProps<"span">, keyof InlineCitationsData> & InlineCitationsData;
type InlineCitationsData = { sources: { title: string; href: string }[]; start?: number };
export function InlineCitations({ sources, start = 1, className, ...props }: InlineCitationsProps) {
  return (
    <span
      data-slot="inline-citations"
      className={cn("inline-flex gap-0.5 align-super tabular-nums", className)}
      {...props}
    >
      {sources.map((s, i) => (
        <Tooltip key={s.href} content={s.title}>
          <a
            className="inline-flex min-w-5 items-center justify-center leading-5 rounded-md bg-foreground/8 px-1 text-[11px] font-medium hover:text-brand"
            href={s.href}
            aria-label={i + start + ". " + s.title}
          >
            {i + start}
          </a>
        </Tooltip>
      ))}
    </span>
  );
}
