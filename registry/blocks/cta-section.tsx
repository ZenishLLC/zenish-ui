"use client";

import { ArrowRightIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { ButtonLink } from "@/components/ui/button";
import { ShaderGradient } from "@/components/ui/shader-gradient";
import { cn } from "@/lib/utils";

export type CtaSectionProps = Omit<ComponentProps<"section">, "title"> & {
  title?: string;
  description?: string;
  action?: { label: string; href: string };
  secondary?: { label: string; href: string };
};

/** The words sit on a solid panel, so they stay readable over any color. */
export function CtaSection({ title = "Your first route is on us", description = "Bring tomorrow's addresses. You will have a plan before the kettle boils.", action = { label: "Plan a route", href: "/start" }, secondary = { label: "Talk to a dispatcher", href: "/contact" }, className, ...props }: CtaSectionProps) {
  return (
    <section data-slot="cta-section" className={cn("mx-auto w-full max-w-7xl px-2 py-10 sm:px-6", className)} {...props}>
      <div className="relative isolate overflow-hidden rounded-4xl p-3 sm:p-10">
        <ShaderGradient className="-z-1" colors={["var(--chart-1)", "var(--chart-2)", "var(--chart-1)", "var(--card)"]} speed={0.7} />
        <div className="max-w-lg rounded-3xl bg-card p-7 text-card-foreground shadow-xl sm:p-10">
          <h2 className="text-4xl/[1.05] font-medium tracking-[-0.03em] text-balance sm:text-5xl/[1.02]">{title}</h2>
          <p className="mt-4 text-base/7 text-pretty text-muted-foreground">{description}</p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            <ButtonLink size="lg" href={action.href}>
              {action.label} <ArrowRightIcon className="rtl:-scale-x-100" />
            </ButtonLink>
            <ButtonLink size="lg" variant="ghost" href={secondary.href}>
              {secondary.label}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
