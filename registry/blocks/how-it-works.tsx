"use client";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export type HowItWorksProps = Omit<ComponentProps<"section">, "heading" | "steps"> & {
  heading?: string;
  steps?: [string, string, string, string][];
};
export function HowItWorks({
  heading = "How a print run works",
  steps = [
    [
      "Brief",
      "Set the specifications",
      "Choose stock, binding and trim size. Attach the working files for your printer.",
      "A5 · 96 pages · sewn",
    ],
    [
      "Proof",
      "Check the printed sheet",
      "Mark corrections directly on the proof and request a fresh copy.",
      "Page 14 · widen gutter",
    ],
    [
      "Print",
      "Release the edition",
      "Approve the last revision and confirm how many copies to bind.",
      "500 copies · 20 cartons",
    ],
  ],
  className,
  ...rest
}: HowItWorksProps) {
  return (
    <section
      data-slot="how-it-works"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-5xl grid gap-12 md:grid-cols-[2fr_3fr]",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <ol className="divide-y">
        {steps.map(([id, title, copy, example], i) => (
          <li key={id} className="flex gap-5 py-7 first:pt-0">
            <span className="font-mono text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3 className="text-xl font-medium">{title}</h3>
              <p className="my-3 leading-6 text-muted-foreground">{copy}</p>
              <Badge>{example}</Badge>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
