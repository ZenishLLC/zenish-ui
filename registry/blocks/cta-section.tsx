"use client";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowRightIcon } from "lucide-react";
import { type ComponentProps } from "react";

export type CtaSectionProps = Omit<ComponentProps<"section">, "heading" | "description" | "action" | "href"> & {
  heading?: string;
  description?: string;
  action?: string;
  href?: string;
};
export function CtaSection({
  heading = "Ready for a press check?",
  description = "Bring your cover file. We’ll make a proof on the stock you choose.",
  action = "Book a proof",
  href = "/proof",
  className,
  ...rest
}: CtaSectionProps) {
  return (
    <section
      data-slot="cta-section"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-6xl",
        className,
      )}
      {...rest}
    >
      <div className="flex flex-wrap items-center justify-between gap-7 rounded-3xl bg-tray p-8 sm:p-14">
        <div>
          <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
          <p className="mt-3 max-w-lg text-pretty leading-6 text-muted-foreground">{description}</p>
        </div>
        <a className={buttonVariants({ size: "lg" })} href={href}>
          {action}
          <ArrowRightIcon className="rtl:-scale-x-100" />
        </a>
      </div>
    </section>
  );
}
