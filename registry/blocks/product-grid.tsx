"use client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { type ComponentProps, useState } from "react";
const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
export type ProductGridProps = Omit<
  ComponentProps<"section">,
  "heading" | "products" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  products?: { name: string; category: string; cents: number; href: string }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};
export function ProductGrid({
  heading = "Shop the press",
  products = [
    { name: "Pocket atlas", category: "Books", cents: 1250, href: "/shop/0" },
    { name: "Estuary, issue 8", category: "Journals", cents: 2400, href: "/shop/1" },
    { name: "Tidal studies", category: "Prints", cents: 3600, href: "/shop/2" },
    { name: "A guide to grain", category: "Books", cents: 1800, href: "/shop/3" },
    { name: "West Pier", category: "Prints", cents: 4200, href: "/shop/4" },
    { name: "Field notes", category: "Journals", cents: 1600, href: "/shop/5" },
  ],
  value,
  defaultValue = "All",
  onValueChange,
  className,
  ...rest
}: ProductGridProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [budget, setBudget] = useState(false);
  const categories = ["All", ...new Set(products.map((p) => p.category))];
  const visible = products
    .map((p, index) => ({ ...p, cover: index + 1 }))
    .filter((p) => (current === "All" || p.category === current) && (!budget || p.cents < 2000));
  return (
    <section
      data-slot="product-grid"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-6xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <div className="my-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1">
          {categories.map((c) => (
            <Button
              key={c}
              aria-pressed={c === current}
              variant={c === current ? "secondary" : "ghost"}
              onClick={() => change(c)}
            >
              {c}
            </Button>
          ))}
        </div>
        <Checkbox checked={budget} onCheckedChange={setBudget}>
          Under $20
        </Checkbox>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">
        {visible.map((p) => (
          <a key={p.href} href={p.href} className="group">
            <div className="grid place-items-center overflow-hidden rounded-2xl bg-tray py-7 sm:py-10">
              <div
                className={cn(
                  "w-1/2 rounded-sm bg-card shadow-md transition-transform group-hover:-translate-y-1",
                  p.category === "Prints"
                    ? "rotate-6"
                    : p.category === "Books"
                      ? "-rotate-6 border-s-4"
                      : "bg-primary text-primary-foreground",
                )}
              >
                <svg aria-hidden viewBox="0 0 120 150" fill="none" stroke="currentColor" className="w-full">
                  {Array.from({ length: 16 }, (_, i) => (
                    <ellipse
                      key={i}
                      cx="60"
                      cy="75"
                      rx={42 - i * 2}
                      ry="54"
                      transform={`rotate(${p.cover * i * 3} 60 75)`}
                    />
                  ))}
                </svg>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap justify-between gap-2">
              <h3 className="font-medium group-hover:underline">{p.name}</h3>
              <span className="tabular-nums">{usd(p.cents)}</span>
            </div>
          </a>
        ))}
      </div>
      {!visible.length && <p role="status">No editions match. Try changing the filters.</p>}
    </section>
  );
}
