"use client";

import { SearchIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { CommandPalette } from "@/components/ui/command-palette";
import { Kbd } from "@/components/ui/kbd";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";
import { catalog, repo } from "../lib/catalog";
import { Logo } from "./logo";

const links = [
  { href: "/components", label: "Components" },
  { href: "/docs", label: "Docs" },
];

export function SiteSearch({ className }: { className?: string }) {
  const router = useRouter();
  return (
    <CommandPalette
      placeholder="Search components, charts and blocks"
      trigger={
        <Button variant="outline" aria-label="Search" className={cn("text-muted-foreground sm:w-52 sm:justify-start", className)}>
          <SearchIcon />
          <span className="max-sm:hidden">Search</span>
          <Kbd keys={["⌘", "K"]} className="ms-auto max-sm:hidden" />
        </Button>
      }
      groups={catalog.map((category) => ({
        label: category.title,
        items: category.items.map((item) => ({
          id: item.name,
          label: item.title,
          hint: item.description,
          keywords: [item.name, item.use, ...(item.keywords ?? [])],
          onSelect: () => router.push(`/components/${item.name}`),
        })),
      }))}
    />
  );
}

export function SiteHeader({ leading, className }: { leading?: ReactNode; className?: string }) {
  const path = usePathname();
  return (
    <header className={cn("sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-lg", className)}>
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-1 px-4 sm:px-6">
        {leading}
        <Link href="/" className="me-3 flex items-center gap-2 rounded-md font-medium outline-none focus-visible:outline-2 focus-visible:outline-ring">
          <Logo className="size-6" />
          <span className="max-[400px]:sr-only">Zenish UI</span>
        </Link>
        <nav aria-label="Main" className="flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={path.startsWith(link.href) ? "page" : undefined}
              className="rounded-lg px-2.5 py-1.5 text-[13px] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:font-medium aria-[current=page]:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-2">
          <SiteSearch />
          <ThemeToggle className="max-md:hidden" />
          <Button variant="ghost" size="icon" aria-label="Zenish UI on GitHub" nativeButton={false} render={<a href={`https://github.com/${repo}`} />}>
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden>
              <path d="M8 .2a8 8 0 0 0-2.5 15.6c.4 0 .5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.4.7 0-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.500 7.500 0 0 1 4 0c1.500-1 2.200-.8 2.200-.8.4 1.100.2 1.900.1 2.100.5.6.8 1.300.8 2.200 0 3.100-1.900 3.700-3.700 3.900.3.300.6.800.6 1.500v2.200c0 .2.1.5.6.4A8 8 0 0 0 8 .2z" />
            </svg>
          </Button>
        </div>
      </div>
    </header>
  );
}
