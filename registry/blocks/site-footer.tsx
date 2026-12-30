import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type SiteFooterProps = Omit<ComponentProps<"footer">, "children"> & {
  brand?: string;
  tagline?: string;
  groups?: { title: string; links: { label: string; href: string }[] }[];
  status?: { label: string; href: string };
  legal?: { label: string; href: string }[];
  /** Theme toggle, language menu or social links. */
  extra?: ReactNode;
};

const links = (entries: string[]) => entries.map((label) => ({ label, href: `/${label.toLowerCase().replace(/\s+/g, "-")}` }));

export function SiteFooter({
  brand = "Tern",
  tagline = "Route planning for people who actually drive the van.",
  groups = [
    { title: "Product", links: links(["Routes", "Drivers", "Tracking", "Billing", "Pricing"]) },
    { title: "Learn", links: links(["Guides", "Events", "Updates", "API reference"]) },
    { title: "Company", links: links(["About", "Careers", "Press", "Contact"]) },
  ],
  status = { label: "Everything is running", href: "/status" },
  legal = links(["Privacy", "Terms", "Security"]),
  extra,
  className,
  ...props
}: SiteFooterProps) {
  const link = "w-fit rounded-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
  return (
    <footer data-slot="site-footer" className={cn("w-full overflow-hidden border-t border-border", className)} {...props}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-x-8 gap-y-12 py-16 md:grid-cols-[minmax(0,1.4fr)_minmax(0,2fr)]">
          <div className="flex flex-col items-start">
            <p className="max-w-64 text-lg/7 font-medium tracking-tight text-balance">{tagline}</p>
            <a href={status.href} className={cn(link, "mt-6 flex items-center gap-2 text-[13px]")}>
              <span aria-hidden className="size-2 rounded-full bg-success ring-4 ring-success/15" /> {status.label}
            </a>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {groups.map((group) => (
              <nav key={group.title} aria-label={group.title} className="flex flex-col gap-3">
                <h2 className="font-medium">{group.title}</h2>
                {group.links.map((entry) => (
                  <a key={entry.label} href={entry.href} className={link}>
                    {entry.label}
                  </a>
                ))}
              </nav>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border py-6 text-[13px]">
          <span className="text-muted-foreground">© {brand}</span>
          {legal.map((entry) => (
            <a key={entry.label} href={entry.href} className={link}>
              {entry.label}
            </a>
          ))}
          {extra ? <div className="ms-auto">{extra}</div> : null}
        </div>
      </div>
      <svg aria-hidden viewBox="0 0 100 22" className="mx-auto block w-full max-w-6xl fill-foreground/5 select-none">
        <text x="50" y="25" textAnchor="middle" fontSize="33" fontWeight="600" letterSpacing="-1.8" textLength={brand.length > 6 ? 98 : undefined} lengthAdjust="spacingAndGlyphs">
          {brand}
        </text>
      </svg>
    </footer>
  );
}
