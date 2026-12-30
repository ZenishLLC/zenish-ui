"use client";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export type FeatureBentoProps = Omit<ComponentProps<"section">, "heading" | "features"> & {
  heading?: string;
  features?: [string, string][];
};
export function FeatureBento({
  heading = "A closer look at Fold",
  features = [
    ["Job jackets", "Gather artwork, paper specs and delivery notes in one brief."],
    ["Proof history", "Compare each revision with the last file you sent."],
    ["Press calendar", "Reserve a slot before you promise a delivery date."],
  ],
  className,
  ...rest
}: FeatureBentoProps) {
  return (
    <section
      data-slot="feature-bento"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-5xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <div className="mt-8 grid gap-4 md:grid-cols-5">
        {features.map(([title, copy], i) => (
          <div
            key={title}
            className={cn(
              "overflow-hidden rounded-3xl bg-tray p-7",
              i === 0 ? "md:col-span-3 md:row-span-2" : "md:col-span-2",
            )}
          >
            <h3 className="text-xl font-medium">{title}</h3>
            <p className="mt-2 max-w-sm leading-6 text-muted-foreground">{copy}</p>
            {i === 0 ? (
              <div className="mx-auto mt-12 max-w-72 -rotate-6 rounded-xl bg-card p-4 shadow-xl">
                <svg
                  aria-hidden
                  viewBox="0 0 400 320"
                  className="w-full text-foreground"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                >
                  <circle cx="280" cy="94" r="49" fill="currentColor" />
                  {Array.from({ length: 24 }, (_, i) => (
                    <path
                      key={i}
                      d={`M0 ${125 + i * 5} Q82 ${30 + i * 9} 184 ${154 + i * 5} T400 ${136 + i * 6}`}
                    />
                  ))}
                </svg>
              </div>
            ) : i === 1 ? (
              <div className="mt-8 flex flex-wrap gap-2">
                {["v1", "v2", "v3", "Approved"].map((v) => (
                  <Badge key={v}>{v}</Badge>
                ))}
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-7 gap-1">
                {Array.from({ length: 7 }, (_, j) => (
                  <span
                    key={j}
                    className={cn(
                      "rounded-lg bg-card py-3 text-center tabular-nums",
                      j === 2 && "bg-brand text-brand-foreground",
                    )}
                  >
                    {12 + j}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
