"use client";

import { MenuIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ComponentTree } from "./component-nav";
import { DocsLinks } from "./docs-nav";
import { mainLinks } from "./site-links";

/** Everything the wide layout keeps in its header and side lists, for small screens. */
export function SiteMenu() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const close = () => setOpen(false);
  return (
    <Drawer side="left" open={open} onOpenChange={setOpen}>
      <DrawerTrigger render={<Button variant="ghost" size="icon" aria-label="Menu" className="-ms-1.5 me-1 lg:hidden" />}>
        <MenuIcon />
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Menu</DrawerTitle>
        </DrawerHeader>
        <DrawerBody className="px-3 pb-5">
          <nav aria-label="Site" className="flex flex-col gap-6">
            <ul className="grid grid-cols-2 gap-1.5 px-2">
              {mainLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} onClick={close} className="block rounded-lg border border-border px-3 py-2 font-medium outline-none focus-visible:outline-2 focus-visible:outline-ring">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            {path.startsWith("/docs") ? <DocsLinks onNavigate={close} /> : <ComponentTree onNavigate={close} />}
          </nav>
        </DrawerBody>
        <div className="flex items-center justify-between border-t border-border px-5 py-3 text-[13px] text-muted-foreground">
          Theme <ThemeToggle />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
