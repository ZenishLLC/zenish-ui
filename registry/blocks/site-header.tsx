"use client";
import { Button, buttonVariants } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import { ArrowRightIcon, LayersIcon, MenuIcon } from "lucide-react";
import { type ComponentProps } from "react";

export type SiteHeaderProps = Omit<ComponentProps<"section">, "brand" | "home" | "links" | "action" | "href"> & {
  brand?: string;
  home?: string;
  links?: [string, string][];
  action?: string;
  href?: string;
};
export function SiteHeader({
  brand = "Fold",
  home = "/",
  links = [
    ["Products", "/products"],
    ["Pricing", "/pricing"],
    ["Journal", "/journal"],
    ["Studio", "/studio"],
  ],
  action = "Sign in",
  href = "/sign-in",
  className,
  ...rest
}: SiteHeaderProps) {
  return (
    <section
      data-slot="site-header"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-7xl py-0 sm:py-0",
        className,
      )}
      {...rest}
    >
      <header className="flex items-center justify-between gap-4 border-b py-4">
        <h2>
          <a className="flex items-center gap-2 text-xl font-semibold tracking-tight" href={home}>
            <LayersIcon />
            {brand}
          </a>
        </h2>
        <nav className="hidden gap-7 md:flex">
          {links.map(([text, url]) => (
            <a key={url} className="hover:underline" href={url}>
              {text}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a className={buttonVariants({ size: "lg" })} href={href}>
            {action}
            <ArrowRightIcon className="rtl:-scale-x-100" />
          </a>
          <Menu>
            <MenuTrigger
              render={<Button className="md:hidden" variant="outline" size="icon-lg" aria-label="Navigation" />}
            >
              <MenuIcon />
            </MenuTrigger>
            <MenuContent>
              {links.map(([text, url]) => (
                <MenuItem key={url} render={<a href={url} />}>
                  {text}
                </MenuItem>
              ))}
            </MenuContent>
          </Menu>
        </div>
      </header>
    </section>
  );
}
