"use client";
import { Stat } from "@/components/ui/stat";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export type StatsBandProps = Omit<ComponentProps<"section">, "heading" | "figures"> & {
  heading?: string;
  figures?: [string, string][];
};
export function StatsBand({
  heading = "Spring at East Pier Press",
  figures = [
    ["Titles released", "18"],
    ["First editions", "12"],
    ["Sheets printed", "64,800"],
    ["Local stockists", "37"],
  ],
  className,
  ...rest
}: StatsBandProps) {
  return (
    <section
      data-slot="stats-band"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-6xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <div className="mt-8 grid grid-cols-2 gap-8 border-y py-10 md:grid-cols-4">
        {figures.map(([label, v]) => (
          <Stat key={label} label={label} value={v} />
        ))}
      </div>
    </section>
  );
}
