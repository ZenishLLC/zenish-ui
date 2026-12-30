"use client";
import { cn } from "@/lib/utils";
import { LayersIcon } from "lucide-react";
import { type ComponentProps } from "react";

export type SiteFooterProps = Omit<ComponentProps<"section">, "heading" | "description" | "groups"> & {
  heading?: string;
  description?: string;
  groups?: { title: string; links: [string, string][] }[];
};
export function SiteFooter({
  heading = "Fold",
  description = "Production tools for small presses.",
  groups = [
    {
      title: "Explore",
      links: [
        ["Products", "/products"],
        ["Pricing", "/pricing"],
        ["Journal", "/journal"],
        ["Studio", "/studio"],
      ],
    },
    {
      title: "Help",
      links: [
        ["Contact", "/contact"],
        ["Print guide", "/guide"],
      ],
    },
    {
      title: "Legal",
      links: [
        ["Privacy", "/privacy"],
        ["Terms", "/terms"],
      ],
    },
  ],
  className,
  ...rest
}: SiteFooterProps) {
  return (
    <section
      data-slot="site-footer"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-6xl",
        className,
      )}
      {...rest}
    >
      <footer className="grid grid-cols-2 gap-9 border-t pt-10 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-1">
          <LayersIcon aria-hidden className="mb-7 size-8" />
          <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
          <p className="mt-3 max-w-lg text-pretty leading-6 text-muted-foreground">{description}</p>
        </div>
        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title} className="flex flex-col items-start gap-4">
            <h3 className="font-medium">{g.title}</h3>
            {g.links.map(([label, url]) => (
              <a key={url} href={url} className="text-muted-foreground hover:text-foreground">
                {label}
              </a>
            ))}
          </nav>
        ))}
      </footer>
    </section>
  );
}
