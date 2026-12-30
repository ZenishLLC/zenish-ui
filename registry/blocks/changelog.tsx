"use client";
import { Badge } from "@/components/ui/badge";
import { Timeline } from "@/components/ui/timeline";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export type ChangelogProps = Omit<ComponentProps<"section">, "heading" | "releases"> & {
  heading?: string;
  releases?: [string, string, string, string][];
};
export function Changelog({
  heading = "What’s new in Fold",
  releases = [
    ["2.4", "May 14", "Proof overlays", "Place two revisions on top of each other to catch small shifts in type."],
    ["2.3", "Apr 21", "Shared paper library", "Save your printer’s stock list and reuse it across editions."],
    ["2.2", "Mar 18", "Job exports", "Download a job jacket with its proofs and approval notes."],
  ],
  className,
  ...rest
}: ChangelogProps) {
  return (
    <section
      data-slot="changelog"
      className={cn(
        "mx-auto w-full max-w-6xl px-4 py-20 [overflow-wrap:anywhere] sm:px-6 sm:py-28",
        className,
      )}
      {...rest}
    >
      <h2 className="text-3xl/[1.1] font-medium tracking-[-0.03em] text-balance sm:text-4xl/[1.08]">{heading}</h2>
      <Timeline
        className="mt-10"
        events={releases.map(([id, time, title, copy]) => ({
          id,
          time,
          title: (
            <span className="font-medium">
              {title} <Badge>v{id}</Badge>
            </span>
          ),
          content: <p className="max-w-md pb-6 leading-6 text-muted-foreground">{copy}</p>,
        }))}
      />
    </section>
  );
}
