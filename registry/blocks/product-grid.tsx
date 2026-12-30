"use client";

import { CheckIcon, PlusIcon, SearchIcon, ShoppingBagIcon, SlidersHorizontalIcon, StarIcon } from "lucide-react";
import { type ComponentProps, type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, InputGroup } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RadioGroup } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { useAgentValue } from "@/hooks/use-agent-value";
import { ProductArt } from "@/lib/product-art";
import { cn } from "@/lib/utils";

const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: cents % 100 ? 2 : 0 });

export type ProductItem = {
  name: string;
  category: string;
  cents: number;
  href: string;
  /** An `<img>` or your own picture component. It fills a 4 by 5 frame. */
  image?: ReactNode;
  /** One fact that helps people choose, such as the material. */
  detail?: string;
  rating?: number;
  inStock?: boolean;
};

export type ProductGridProps = Omit<ComponentProps<"section">, "defaultValue"> & {
  heading?: string;
  products?: ProductItem[];
  /** The chosen category, or "All". */
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
  onQuickAdd?: (product: ProductItem) => void;
};

const tableware: ProductItem[] = [
  { name: "Gooseneck stovetop kettle", category: "Metal", cents: 11800, href: "#p-kettle", rating: 4.9, detail: "Brushed steel, walnut handle", image: <ProductArt name="kettle" /> },
  { name: "Stoneware espresso cup set", category: "Ceramic", cents: 3800, href: "#p-cups", rating: 4.8, detail: "Speckled clay, set of two", image: <ProductArt name="cups" /> },
  { name: "End-grain oak board", category: "Wood", cents: 7400, href: "#p-board", rating: 4.9, detail: "White oak, 40 cm", image: <ProductArt name="board" /> },
  { name: "Ribbed glass carafe", category: "Glass", cents: 4600, href: "#p-carafe", rating: 4.6, detail: "Heatproof, 650 ml", image: <ProductArt name="carafe" /> },
  { name: "Wide ramen bowl", category: "Ceramic", cents: 3200, href: "#p-bowl", rating: 4.7, detail: "Two-tone ash glaze", image: <ProductArt name="bowl" /> },
  { name: "Washed linen apron", category: "Linen", cents: 5400, href: "#p-apron", rating: 4.8, detail: "Belgian flax, one size", image: <ProductArt name="apron" /> },
  { name: "Walnut pocket tray", category: "Wood", cents: 4200, href: "#p-tray", rating: 4.5, detail: "Oiled walnut, 24 cm", inStock: false, image: <ProductArt name="tray" /> },
  { name: "Covered butter dish", category: "Ceramic", cents: 2900, href: "#p-dish", rating: 4.7, detail: "Holds a 250 g block", image: <ProductArt name="butter-dish" /> },
  { name: "Cast iron mortar", category: "Metal", cents: 6200, href: "#p-mortar", rating: 4.9, detail: "With a walnut pestle", image: <ProductArt name="mortar" /> },
];

const prices: Record<string, { label: string; fits: (cents: number) => boolean }> = {
  any: { label: "Any price", fits: () => true },
  low: { label: "Under $40", fits: (cents) => cents < 4000 },
  mid: { label: "$40 to $80", fits: (cents) => cents >= 4000 && cents <= 8000 },
  high: { label: "Over $80", fits: (cents) => cents > 8000 },
};
const sorts: Record<string, { label: string; by?: (a: ProductItem, b: ProductItem) => number }> = {
  featured: { label: "Featured" },
  cheap: { label: "Lowest price", by: (a, b) => a.cents - b.cents },
  dear: { label: "Highest price", by: (a, b) => b.cents - a.cents },
  rated: { label: "Best rated", by: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) },
};

export function ProductGrid({ heading = "Kitchen and table", products = tableware, value, defaultValue = "All", onValueChange, onQuickAdd, className, ...props }: ProductGridProps) {
  const [category, setCategory] = useAgentValue(value, defaultValue, onValueChange);
  const [price, setPrice] = useState("any");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [bag, setBag] = useState<string[]>([]);

  const categories = ["All", ...new Set(products.map((product) => product.category))];
  const words = query.trim().toLowerCase();
  const matching = products.filter(
    (product) =>
      (category === "All" || product.category === category) &&
      prices[price]!.fits(product.cents) &&
      (!inStockOnly || product.inStock !== false) &&
      `${product.name} ${product.category} ${product.detail ?? ""}`.toLowerCase().includes(words),
  );
  const order = sorts[sort]?.by;
  const visible = order ? matching.toSorted(order) : matching;
  const filters = Number(price !== "any") + Number(inStockOnly);
  const reset = () => {
    setCategory("All");
    setPrice("any");
    setInStockOnly(false);
    setQuery("");
  };

  return (
    <section data-slot="product-grid" className={cn("mx-auto w-full max-w-6xl px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10", className)} {...props}>
      <header className="flex flex-wrap items-center gap-x-3 gap-y-4">
        <h1 className="me-auto text-2xl font-medium tracking-tight">{heading}</h1>
        <InputGroup leading={<SearchIcon />} className="max-sm:order-last sm:max-w-56">
          <Input type="search" aria-label="Search products" placeholder="Search" value={query} onValueChange={setQuery} />
        </InputGroup>
        <p role="status" className="flex items-center gap-1.5 tabular-nums">
          <ShoppingBagIcon className="size-4" aria-hidden /> Bag ({bag.length})
        </p>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-border">
        <div role="group" aria-label="Category" className="-mb-px flex min-w-0 flex-1 gap-5 overflow-x-auto [scrollbar-width:none]">
          {categories.map((entry) => (
            <button
              key={entry}
              type="button"
              aria-pressed={category === entry}
              onClick={() => setCategory(entry)}
              className="shrink-0 cursor-default border-b border-transparent py-3 text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-pressed:border-foreground aria-pressed:text-foreground"
            >
              {entry}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 pb-2 max-sm:w-full">
          <Popover>
            <PopoverTrigger render={<Button variant="ghost" />}>
              <SlidersHorizontalIcon /> Filter{filters ? ` (${filters})` : ""}
            </PopoverTrigger>
            <PopoverContent align="end" className="w-56 p-4">
              <RadioGroup aria-label="Price" value={price} onValueChange={setPrice} options={Object.entries(prices).map(([key, entry]) => ({ value: key, label: entry.label }))} />
              <div className="mt-4 border-t border-border pt-4">
                <Checkbox checked={inStockOnly} onCheckedChange={setInStockOnly}>
                  In stock only
                </Checkbox>
              </div>
            </PopoverContent>
          </Popover>
          <div className="w-36 max-sm:ms-auto">
            <Select aria-label="Sort products" value={sort} onValueChange={(next) => setSort(next ?? "featured")} options={Object.entries(sorts).map(([key, entry]) => ({ value: key, label: entry.label }))} />
          </div>
        </div>
      </div>

      {visible.length ? (
        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 md:grid-cols-3">
          {visible.map((product) => {
            const soldOut = product.inStock === false;
            const added = bag.includes(product.href);
            return (
              <li key={product.href} className="group/product relative flex flex-col">
                <div className="aspect-4/5 overflow-hidden rounded-2xl bg-tray [&>*]:size-full [&>*]:object-cover [&>*]:transition-transform [&>*]:duration-700 [&>*]:ease-out motion-safe:group-hover/product:[&>*]:scale-103">{product.image}</div>
                {soldOut ? null : (
                  <Button
                    variant="outline"
                    size="icon"
                    className="absolute end-3 top-3 z-1 rounded-full pointer-coarse:size-10"
                    aria-label={added ? `Add another ${product.name}` : `Add ${product.name} to bag`}
                    onClick={() => {
                      setBag((current) => [...current, product.href]);
                      onQuickAdd?.(product);
                    }}
                  >
                    {added ? <CheckIcon /> : <PlusIcon />}
                  </Button>
                )}
                <div className="mt-3.5 flex items-baseline justify-between gap-x-4 max-sm:flex-col">
                  <h2 className="font-medium text-pretty">
                    <a href={product.href} className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring">
                      {product.name}
                    </a>
                  </h2>
                  <p className="tabular-nums">{soldOut ? "Sold out" : usd(product.cents)}</p>
                </div>
                <div className="mt-0.5 flex justify-between gap-4 text-[13px] text-muted-foreground">
                  <p className="min-w-0">{product.detail}</p>
                  {product.rating ? (
                    <p aria-label={`Rated ${product.rating} out of 5`} className="flex items-center gap-1 self-start tabular-nums max-sm:hidden">
                      <StarIcon className="size-3 fill-current" aria-hidden /> {product.rating.toFixed(1)}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          className="py-24"
          title="Nothing matches"
          description="Try another category, or take a filter off."
          action={
            <Button variant="outline" onClick={reset}>
              Show everything
            </Button>
          }
        />
      )}
    </section>
  );
}
