"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ButtonLink } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { areaOf, menu } from "../lib/menu";
import { repoUrl } from "../lib/site";
import { Logo } from "./logo";
import { mainLinks } from "./site-links";
import { SiteMenu } from "./site-menu";
import { SiteSearch } from "./site-search";

/** An item's page lives under /components, but it belongs to its own area in the menu. */
function areaHref(path: string) {
  const [first, name] = path.split("/").filter(Boolean);
  const category = first === "components" && name ? menu.find((entry) => entry.items.some((item) => item.name === name)) : undefined;
  return category ? `/${areaOf(category.slug).slug}/` : `/${first ?? ""}/`;
}

export function SiteHeader() {
  const current = areaHref(usePathname());
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-lg">
      <a href="#content" className="absolute start-4 top-2 z-10 rounded-lg bg-primary px-3 py-2 text-primary-foreground not-focus:sr-only">
        Skip to content
      </a>
      <div className="mx-auto flex h-14 max-w-7xl items-center px-4 sm:px-6">
        <SiteMenu />
        <Link href="/" className="me-5 flex items-center gap-2 rounded-md font-medium outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <Logo className="size-6" /> Zenish UI
        </Link>
        <nav aria-label="Main" className="flex max-lg:hidden">
          {mainLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={current === link.href ? "page" : undefined}
              className="rounded-lg px-2.5 py-1.5 text-[13px] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:font-medium aria-[current=page]:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-1.5 sm:gap-2">
          <SiteSearch />
          <ThemeToggle className="max-lg:hidden" />
          <ButtonLink variant="ghost" size="icon" aria-label="Zenish UI on GitHub" href={repoUrl}>
            <GitHubMark />
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}

export function GitHubMark() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M8 .2a8 8 0 0 0-2.5 15.6c.4 0 .5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.4.7 0-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.500 7.500 0 0 1 4 0c1.500-1 2.200-.8 2.200-.8.4 1.100.2 1.900.1 2.100.5.6.8 1.300.8 2.200 0 3.100-1.900 3.700-3.700 3.900.3.300.6.800.6 1.500v2.200c0 .2.1.5.6.4A8 8 0 0 0 8 .2z" />
    </svg>
  );
}
