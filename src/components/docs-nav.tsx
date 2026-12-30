"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { guideHref, guideMenu } from "../lib/menu";

const sections = [...new Set(guideMenu.map((guide) => guide.section))];

export function DocsLinks({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname().replace(/\/?$/, "/");
  return (
    <div className="flex flex-col gap-6">
      {sections.map((section) => (
        <div key={section}>
          <p className="mb-1 px-2 text-[13px] font-medium">{section}</p>
          <ul className="flex flex-col">
            {guideMenu
              .filter((guide) => guide.section === section)
              .map((guide) => (
                <li key={guide.slug}>
                  <Link
                    href={guideHref(guide.slug)}
                    onClick={onNavigate}
                    aria-current={path === guideHref(guide.slug) ? "page" : undefined}
                    className="block rounded-md px-2 py-1 text-[13px] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-accent aria-[current=page]:text-foreground"
                  >
                    {guide.title}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function DocsNav() {
  return (
    <nav aria-label="Guides" className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-48 shrink-0 overflow-y-auto py-10 [scrollbar-width:thin] lg:block">
      <DocsLinks />
    </nav>
  );
}
