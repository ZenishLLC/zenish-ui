"use client";

import { BellIcon, BookOpenIcon, CalendarIcon, CreditCardIcon, LifeBuoyIcon, MapIcon, MenuIcon, TruckIcon, UsersIcon } from "lucide-react";
import { useState, type ReactElement, type ReactNode } from "react";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { ButtonLink, Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { NavigationMenu, type NavEntry } from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";

export type SiteHeaderProps = {
  brand?: ReactNode;
  homeHref?: string;
  items?: NavEntry[];
  signIn?: { label: string; href: string };
  action?: { label: string; href: string };
  /** Swap in a router link: `(href) => <Link href={href} />`. */
  renderLink?: (href: string) => ReactElement;
  className?: string;
};

/** A simple drawn mark. Replace it with your logo. */
function Mark() {
  return (
    <span className="flex items-center gap-2 text-base font-semibold tracking-tight">
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
        <path d="M3 13.500 12 4l9 9.500-4.500 6.500h-9z" className="fill-foreground" />
        <path d="M8 13.500h8" className="stroke-background" strokeWidth="2" strokeLinecap="round" />
      </svg>
      Tern
    </span>
  );
}

const defaultItems: NavEntry[] = [
  {
    label: "Product",
    links: [
      { label: "Routes", href: "/routes", description: "Plan the day in one drag", icon: <MapIcon /> },
      { label: "Drivers", href: "/drivers", description: "Shifts, breaks and messages", icon: <UsersIcon /> },
      { label: "Tracking", href: "/tracking", description: "Live links for customers", icon: <TruckIcon /> },
      { label: "Billing", href: "/billing", description: "Invoices from finished jobs", icon: <CreditCardIcon /> },
    ],
  },
  {
    label: "Resources",
    links: [
      { label: "Guides", href: "/guides", description: "Start with your first route", icon: <BookOpenIcon /> },
      { label: "Events", href: "/events", description: "Workshops for dispatchers", icon: <CalendarIcon /> },
      { label: "Updates", href: "/updates", description: "What changed this month", icon: <BellIcon /> },
      { label: "Support", href: "/support", description: "Talk to a person", icon: <LifeBuoyIcon /> },
    ],
  },
  { label: "Customers", href: "/customers" },
  { label: "Pricing", href: "/pricing" },
];

export function SiteHeader({ brand = <Mark />, homeHref = "/", items = defaultItems, signIn = { label: "Sign in", href: "/sign-in" }, action = { label: "Start free", href: "/start" }, renderLink, className }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const row = "flex items-center gap-3 rounded-lg px-1 py-2 text-sm outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring";
  return (
    <header data-slot="site-header" className={cn("sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-lg", className)}>
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 sm:px-6">
        <a href={homeHref} className="w-fit rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
          {brand}
        </a>
        <NavigationMenu items={items} renderLink={renderLink} className="max-md:hidden" />
        <div className="col-start-3 flex items-center justify-end gap-1.5">
          <ButtonLink href={signIn.href} variant="ghost" className="max-md:hidden">
            {signIn.label}
          </ButtonLink>
          <ButtonLink href={action.href}>{action.label}</ButtonLink>
          <Drawer side="right" open={open} onOpenChange={setOpen}>
            <DrawerTrigger render={<Button variant="ghost" size="icon" aria-label="Open menu" className="md:hidden" />}>
              <MenuIcon />
            </DrawerTrigger>
            <DrawerContent>
              <DrawerTitle className="p-5 pb-2">Menu</DrawerTitle>
              <nav aria-label="Main" className="flex flex-1 flex-col px-5 pb-5">
                <Accordion>
                  {items
                    .filter((item) => item.links)
                    .map((item) => (
                      <AccordionItem key={item.label} value={item.label} title={item.label}>
                        {item.links!.map((link) => (
                          <a key={link.label} href={link.href} onClick={() => setOpen(false)} className={cn(row, "[&_svg]:size-4")}>
                            {link.icon} {link.label}
                          </a>
                        ))}
                      </AccordionItem>
                    ))}
                </Accordion>
                {items
                  .filter((item) => item.href)
                  .map((item) => (
                    <a key={item.label} href={item.href} onClick={() => setOpen(false)} className={cn(row, "border-t border-border py-3 font-medium")}>
                      {item.label}
                    </a>
                  ))}
                <ButtonLink href={signIn.href} variant="outline" className="mt-auto">
                  {signIn.label}
                </ButtonLink>
              </nav>
            </DrawerContent>
          </Drawer>
        </div>
      </div>
    </header>
  );
}
