"use client";

import { useInView } from "motion/react";
import { useRef, type ComponentProps } from "react";
import { NumberTicker } from "@/components/ui/number-ticker";
import { cn } from "@/lib/utils";

export type StatsBandProps = Omit<ComponentProps<"section">, "title"> & {
  title?: string;
  stats?: { value: number; format?: Intl.NumberFormatOptions; suffix?: string; label: string }[];
  /** Says where the figures come from. */
  source?: string;
};

export function StatsBand({
  title = "A year of repairs at Second Bell",
  stats = [
    { value: 18420, label: "bikes back on the road" },
    { value: 96, suffix: "%", label: "fixed on the first visit" },
    { value: 41, suffix: " min", label: "for a typical repair" },
    { value: 7.2, suffix: " t", format: { minimumFractionDigits: 1 }, label: "of steel kept out of scrap" },
  ],
  source = "Workshop records, March 2026 to February 2027",
  className,
  ...props
}: StatsBandProps) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.35 });
  return (
    <section ref={ref} data-slot="stats-band" className={cn("mx-auto w-full max-w-6xl px-4 py-20 sm:px-6", className)} {...props}>
      <div className="mb-12 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <h2 className="text-2xl font-medium tracking-tight text-balance">{title}</h2>
        <p className="text-[13px] text-muted-foreground">{source}</p>
      </div>
      <dl className="grid grid-cols-2 gap-y-10 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse border-s border-border ps-5">
            <dt className="mt-1 text-pretty text-muted-foreground">{stat.label}</dt>
            <dd className="flex items-baseline text-4xl font-medium tracking-[-0.03em] sm:text-5xl">
              <NumberTicker value={seen ? stat.value : 0} format={stat.format} />
              {stat.suffix ? <span className="text-[0.6em] whitespace-pre text-muted-foreground">{stat.suffix}</span> : null}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
