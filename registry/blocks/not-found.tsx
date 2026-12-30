"use client";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowRightIcon } from "lucide-react";
import { type ComponentProps } from "react";

export type NotFoundProps = Omit<ComponentProps<"section">, "heading" | "description" | "action" | "href"> & {
  heading?: string;
  description?: string;
  action?: string;
  href?: string;
};
export function NotFound({
  heading = "This page is out of print.",
  description = "The link may have changed. Browse the latest editions from our home page.",
  action = "Back to home",
  href = "/",
  className,
  ...rest
}: NotFoundProps) {
  return (
    <section
      data-slot="not-found"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl text-center sm:py-36",
        className,
      )}
      {...rest}
    >
      <div aria-hidden className="mb-7 font-mono text-9xl tracking-tighter">
        4<span className="inline-block size-20 rounded-full border-[12px] border-dashed border-foreground" />4
      </div>
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <p className="mx-auto mb-6 mt-3 max-w-lg text-pretty leading-6 text-muted-foreground">{description}</p>
      <a className={buttonVariants({ size: "lg" })} href={href}>
        {action}
        <ArrowRightIcon className="rtl:-scale-x-100" />
      </a>
    </section>
  );
}
