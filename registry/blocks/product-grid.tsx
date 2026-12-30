"use client";

import { CheckIcon, PlusIcon, SearchIcon, ShoppingBagIcon, XIcon } from "lucide-react";
import { type ComponentProps, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, InputGroup } from "@/components/ui/input";
import { Rating } from "@/components/ui/rating";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

export type ProductItem = {
  name: string;
  category: string;
  cents: number;
  href: string;
  rating?: number;
  reviews?: number;
  inStock?: boolean;
  material?: string;
  shape?: "kettle" | "mug" | "board" | "carafe" | "bowl" | "apron" | "tray" | "dish" | "mortar";
};

export type ProductGridProps = Omit<
  ComponentProps<"section">,
  "heading" | "products" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  products?: ProductItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
  onQuickAdd?: (product: ProductItem) => void;
};

const defaultProducts: ProductItem[] = [
  { name: "Gooseneck stovetop kettle", category: "Metal", cents: 11800, href: "#p-kettle", rating: 4.9, reviews: 128, inStock: true, material: "Brushed 304 steel", shape: "kettle" },
  { name: "Stoneware espresso cup set", category: "Ceramic", cents: 3800, href: "#p-mug", rating: 4.8, reviews: 64, inStock: true, material: "Speckled clay · Set of 2", shape: "mug" },
  { name: "End-grain white oak board", category: "Wood", cents: 7400, href: "#p-board", rating: 4.9, reviews: 91, inStock: true, material: "Kiln-dried oak · 40 cm", shape: "board" },
  { name: "Ribbed glass pour carafe", category: "Ceramic", cents: 4600, href: "#p-carafe", rating: 4.6, reviews: 42, inStock: true, material: "Borosilicate · 650 ml", shape: "carafe" },
  { name: "Wide ramen serving bowl", category: "Ceramic", cents: 3200, href: "#p-bowl", rating: 4.7, reviews: 53, inStock: true, material: "Matte ash glaze", shape: "bowl" },
  { name: "Washed flax work apron", category: "Linen", cents: 5400, href: "#p-apron", rating: 4.8, reviews: 77, inStock: true, material: "240 gsm Belgian flax", shape: "apron" },
  { name: "Walnut counter catch tray", category: "Wood", cents: 4200, href: "#p-tray", rating: 4.5, reviews: 29, inStock: false, material: "Oiled American walnut", shape: "tray" },
  { name: "Covered stoneware butter dish", category: "Ceramic", cents: 2900, href: "#p-dish", rating: 4.7, reviews: 38, inStock: true, material: "Fits European & US sticks", shape: "dish" },
  { name: "Cast iron spice mortar", category: "Metal", cents: 6200, href: "#p-mortar", rating: 4.9, reviews: 46, inStock: true, material: "Seasoned cast iron", shape: "mortar" },
];

function ProductIllustration({ shape }: { shape?: ProductItem["shape"] }) {
  return (
    <svg aria-hidden viewBox="0 0 180 120" className="h-32 w-full text-foreground" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {shape === "kettle" ? (
        <>
          <path d="M58 92 L64 46 H110 L116 92 Z" fill="var(--card)" />
          <path d="M68 46 Q87 38 106 46" />
          <circle cx="87" cy="36" r="4" fill="var(--card)" />
          <path d="M112 56 C132 56 134 82 114 84" />
          <path d="M60 80 C44 76 42 52 30 48" />
        </>
      ) : shape === "board" ? (
        <>
          <rect x="34" y="34" width="96" height="54" rx="8" fill="var(--card)" />
          <path d="M130 50 H148 Q154 50 154 61 Q154 72 148 72 H130" fill="var(--card)" />
          <circle cx="143" cy="61" r="3.5" />
          <line x1="46" y1="46" x2="118" y2="46" opacity="0.3" />
          <line x1="46" y1="76" x2="118" y2="76" opacity="0.3" />
        </>
      ) : shape === "carafe" ? (
        <>
          <path d="M76 26 H104 L100 44 L114 90 Q114 96 106 96 H74 Q66 96 66 90 L80 44 Z" fill="var(--card)" />
          <line x1="80" y1="54" x2="100" y2="54" opacity="0.35" />
          <line x1="74" y1="72" x2="106" y2="72" opacity="0.35" />
        </>
      ) : shape === "bowl" ? (
        <>
          <ellipse cx="90" cy="48" rx="46" ry="12" fill="var(--card)" />
          <path d="M44 48 C46 82 64 92 90 92 C116 92 134 82 136 48" fill="var(--card)" />
          <ellipse cx="90" cy="48" rx="46" ry="12" />
        </>
      ) : shape === "apron" ? (
        <>
          <path d="M70 24 Q90 14 110 24" opacity="0.5" />
          <path d="M68 34 H112 L120 96 H60 Z" fill="var(--card)" />
          <rect x="74" y="60" width="32" height="18" rx="2" opacity="0.45" />
        </>
      ) : shape === "tray" ? (
        <>
          <rect x="36" y="42" width="108" height="44" rx="14" fill="var(--card)" />
          <rect x="44" y="49" width="92" height="30" rx="9" opacity="0.35" />
        </>
      ) : shape === "dish" ? (
        <>
          <rect x="40" y="76" width="100" height="12" rx="6" fill="var(--card)" />
          <path d="M54 76 V52 Q54 44 62 44 H118 Q126 44 126 52 V76 Z" fill="var(--card)" />
          <rect x="82" y="38" width="16" height="6" rx="3" fill="var(--card)" />
        </>
      ) : shape === "mortar" ? (
        <>
          <path d="M54 48 H126 L116 86 Q114 94 104 94 H76 Q66 94 64 86 Z" fill="var(--card)" />
          <path d="M98 48 L118 22 L126 28 L108 48" fill="var(--card)" />
        </>
      ) : (
        <>
          <rect x="64" y="36" width="46" height="54" rx="8" fill="var(--card)" />
          <path d="M110 48 C126 48 126 74 110 74" />
          <line x1="64" y1="50" x2="110" y2="50" opacity="0.3" />
        </>
      )}
    </svg>
  );
}

export function ProductGrid({
  heading = "Kiln & Timber catalog",
  products = defaultProducts,
  value,
  defaultValue = "All",
  onValueChange,
  onQuickAdd,
  className,
  ...rest
}: ProductGridProps) {
  const [category, setCategory] = useAgentValue(value, defaultValue, onValueChange);
  const [priceCap, setPriceCap] = useState<"all" | "under40" | "40to80" | "over80">("all");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [bag, setBag] = useState<string[]>([]);
  const [notice, setNotice] = useState("");

  const categories = useMemo(() => ["All", ...Array.from(new Set(products.map((p) => p.category)))], [products]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (priceCap === "under40" && p.cents >= 4000) return false;
      if (priceCap === "40to80" && (p.cents < 4000 || p.cents > 8000)) return false;
      if (priceCap === "over80" && p.cents <= 8000) return false;
      if (inStockOnly && p.inStock === false) return false;
      if (!q) return true;
      return `${p.name} ${p.category} ${p.material ?? ""}`.toLowerCase().includes(q);
    });
    if (sort === "price-asc") return [...list].sort((a, b) => a.cents - b.cents);
    if (sort === "price-desc") return [...list].sort((a, b) => b.cents - a.cents);
    if (sort === "rating") return [...list].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    return list;
  }, [products, category, priceCap, inStockOnly, query, sort]);

  const activeChips: { key: string; label: string; clear: () => void }[] = [
    ...(category !== "All" ? [{ key: "cat", label: category, clear: () => setCategory("All") }] : []),
    ...(priceCap !== "all"
      ? [{ key: "price", label: { under40: "Under $40", "40to80": "$40–$80", over80: "Over $80" }[priceCap], clear: () => setPriceCap("all") }]
      : []),
    ...(inStockOnly ? [{ key: "stock", label: "In stock", clear: () => setInStockOnly(false) }] : []),
    ...(query.trim() ? [{ key: "q", label: `“${query.trim()}”`, clear: () => setQuery("") }] : []),
  ];

  function clearAll() {
    setCategory("All");
    setPriceCap("all");
    setInStockOnly(false);
    setQuery("");
  }

  return (
    <section
      data-slot="product-grid"
      className={cn("mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <p role="status" className="sr-only">{notice}</p>

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 text-muted-foreground">Everyday tableware, cookware and textiles crafted in small batches.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone={bag.length ? "brand" : "outline"}>
            <ShoppingBagIcon className="size-3.5" aria-hidden />
            Bag ({bag.length})
          </Badge>
        </div>
      </header>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <InputGroup leading={<SearchIcon />} className="min-w-48 flex-1 sm:max-w-72">
          <Input type="search" aria-label="Search products" placeholder="Search goods or materials" value={query} onValueChange={setQuery} />
        </InputGroup>
        <div className="ms-auto flex items-center gap-2">
          <span className="text-xs text-muted-foreground tabular-nums">{visible.length} of {products.length} items</span>
          <div className="w-40">
            <Select
              aria-label="Sort products"
              value={sort}
              onValueChange={(v) => v && setSort(v)}
              options={[
                { value: "featured", label: "Featured" },
                { value: "price-asc", label: "Price: low to high" },
                { value: "price-desc", label: "Price: high to low" },
                { value: "rating", label: "Highest rated" },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Main grid: Facets + Products */}
      <div className="grid gap-6 lg:grid-cols-[14.5rem_minmax(0,1fr)]">
        <aside aria-label="Catalog filters">
          <Card className="p-4">
            <h2 className="mb-2.5 text-xs font-medium text-muted-foreground">Category</h2>
            <div className="flex flex-wrap gap-1.5 lg:flex-col">
              {categories.map((cat) => {
                const active = category === cat;
                const count = cat === "All" ? products.length : products.filter((p) => p.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(cat)}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[13px] transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                      active ? "bg-brand/10 font-medium text-brand" : "text-muted-foreground hover:bg-accent hover:text-foreground",
                    )}
                  >
                    <span>{cat}</span>
                    <span className="text-xs tabular-nums">{count}</span>
                  </button>
                );
              })}
            </div>

            <h2 className="mt-5 mb-2.5 border-t border-border pt-4 text-xs font-medium text-muted-foreground">Price</h2>
            <div className="flex flex-col gap-2">
              {([
                ["all", "All prices"],
                ["under40", "Under $40"],
                ["40to80", "$40 to $80"],
                ["over80", "Over $80"],
              ] as const).map(([val, label]) => (
                <Checkbox
                  key={val}
                  checked={priceCap === val}
                  onCheckedChange={() => setPriceCap(val)}
                >
                  {label}
                </Checkbox>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <span className="text-[13px] font-medium">In stock only</span>
              <Switch aria-label="In stock only" checked={inStockOnly} onCheckedChange={setInStockOnly} />
            </div>
          </Card>
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          {/* Active filter chips */}
          {activeChips.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex h-7 items-center gap-1 rounded-full border border-brand/35 bg-brand/8 px-2.5 text-xs font-medium text-brand hover:bg-brand/14"
                >
                  {chip.label}
                  <XIcon className="size-3" aria-hidden />
                </button>
              ))}
              <Button variant="ghost" size="xs" onClick={clearAll}>Clear all</Button>
            </div>
          ) : null}

          {visible.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((p) => {
                const added = bag.includes(p.href);
                return (
                  <Card key={p.href} className="group overflow-hidden">
                    <div className="bg-tray/70 p-4 transition-colors group-hover:bg-tray">
                      <ProductIllustration shape={p.shape} />
                    </div>
                    <div className="flex flex-1 flex-col gap-2 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <a href={p.href} className="line-clamp-2 font-medium text-pretty hover:underline">{p.name}</a>
                          <p className="truncate text-xs text-muted-foreground">{p.material ?? p.category}</p>
                        </div>
                        <span className="shrink-0 font-medium tabular-nums">{usd(p.cents)}</span>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                        {p.rating ? (
                          <span className="inline-flex items-center gap-1.5 tabular-nums">
                            <Rating readOnly value={p.rating} size="sm" />
                            {p.rating.toFixed(1)}
                          </span>
                        ) : (
                          <span>{p.category}</span>
                        )}
                        {p.inStock === false ? <Badge size="sm" tone="neutral">Sold out</Badge> : null}
                      </div>

                      <Button
                        size="sm"
                        variant={added ? "secondary" : "outline"}
                        disabled={p.inStock === false}
                        className="mt-auto w-full"
                        onClick={() => {
                          setBag((prev) => [...prev, p.href]);
                          onQuickAdd?.(p);
                          setNotice(`Added ${p.name} to bag.`);
                        }}
                      >
                        {added ? <><CheckIcon /> Added to bag</> : <><PlusIcon /> Quick add</>}
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card>
              <EmptyState
                className="py-14"
                icon={<SearchIcon />}
                title="No pieces match these filters"
                description="Remove a category or price filter to browse the rest of the catalog."
                action={<Button variant="outline" size="sm" onClick={clearAll}>Reset filters</Button>}
              />
            </Card>
          )}
        </div>
      </div>
    </section>
  );
}
