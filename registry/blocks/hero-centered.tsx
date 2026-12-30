"use client";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowRightIcon } from "lucide-react";
import { type ComponentProps } from "react";

export type HeroCenteredProps = Omit<
  ComponentProps<"section">,
  "heading" | "description" | "secondary" | "sampleHref" | "action" | "href"
> & {
  heading?: string;
  description?: string;
  secondary?: string;
  sampleHref?: string;
  action?: string;
  href?: string;
};
export function HeroCentered({
  heading = "Your studio has a new paper trail.",
  description = "Fold keeps quotes, proofs and approvals together, from the first estimate to the last box out the door.",
  secondary = "See a sample job",
  sampleHref = "/sample",
  action = "Start a print run",
  href = "/new",
  className,
  ...rest
}: HeroCenteredProps) {
  return (
    <section
      data-slot="hero-centered"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-4xl text-center py-24 sm:py-40",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-5xl leading-[1.04] sm:text-7xl font-medium tracking-[-0.055em]">
        {heading}
      </h2>
      <p className="mt-3 max-w-lg mx-auto text-pretty text-base leading-7 mb-7 mt-6 text-muted-foreground">
        {description}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <a className={buttonVariants({ size: "lg" })} href={href}>
          {action}
          <ArrowRightIcon className="rtl:-scale-x-100" />
        </a>
        <a className={buttonVariants({ variant: "outline", size: "lg" })} href={sampleHref}>
          {secondary}
        </a>
      </div>
    </section>
  );
}
