"use client";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowRightIcon } from "lucide-react";
import { type ComponentProps } from "react";

export type HeroSplitProps = Omit<ComponentProps<"section">, "heading" | "description" | "action" | "href"> & {
  heading?: string;
  description?: string;
  action?: string;
  href?: string;
};
export function HeroSplit({
  heading = "From first draft to first edition.",
  description = "Plan a print run, mark up proofs and book press time with independent printers in your city.",
  action = "Start a print run",
  href = "/new",
  className,
  ...rest
}: HeroSplitProps) {
  return (
    <section
      data-slot="hero-split"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-7xl grid items-center gap-10 md:grid-cols-2 lg:gap-20 sm:py-28",
        className,
      )}
      {...rest}
    >
      <div>
        <h2 className="text-balance text-5xl leading-[1.04] sm:text-7xl font-medium tracking-[-0.055em]">
          {heading}
        </h2>
        <p className="mt-3 max-w-lg text-pretty text-base leading-7 mb-7 mt-6 text-muted-foreground">
          {description}
        </p>
        <a className={buttonVariants({ size: "lg" })} href={href}>
          {action}
          <ArrowRightIcon className="rtl:-scale-x-100" />
        </a>
      </div>
      <div className="overflow-hidden rounded-3xl bg-tray py-10">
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
            <path key={i} d={`M0 ${125 + i * 5} Q82 ${30 + i * 9} 184 ${154 + i * 5} T400 ${136 + i * 6}`} />
          ))}
        </svg>
      </div>
    </section>
  );
}
