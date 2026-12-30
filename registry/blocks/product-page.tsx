"use client";

import { CheckIcon, HeartIcon, RotateCcwIcon, ShieldCheckIcon, ShoppingBagIcon, TruckIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { RadioGroup } from "@/components/ui/radio-group";
import { Rating } from "@/components/ui/rating";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

export type ProductPageProps = Omit<
  ComponentProps<"section">,
  "heading" | "description" | "editions" | "onAdd" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  description?: string;
  editions?: [string, number][];
  onAdd?: (edition: string, quantity: number) => void;
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};

const galleryViews = [
  { id: "profile", label: "Side profile" },
  { id: "spout", label: "Gooseneck spout" },
  { id: "lid", label: "Vented lid" },
  { id: "base", label: "Induction base" },
] as const;

const finishes = [
  { id: "graphite", label: "Matte Graphite", swatch: "bg-primary" },
  { id: "steel", label: "Brushed Steel", swatch: "bg-muted-foreground/45" },
  { id: "sandstone", label: "Sandstone", swatch: "bg-chart-3/60" },
];

function KettleArtwork({ view }: { view: (typeof galleryViews)[number]["id"] }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 360 280"
      className="h-full w-full text-foreground"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {view === "profile" ? (
        <>
          <ellipse cx="184" cy="222" rx="92" ry="12" fill="var(--foreground)" opacity="0.06" stroke="none" />
          <path d="M118 214 L132 104 H232 L246 214 Q246 222 234 222 H130 Q118 222 118 214 Z" fill="var(--card)" />
          <path d="M138 104 Q182 86 226 104" fill="var(--card)" />
          <rect x="172" y="76" width="20" height="14" rx="5" fill="var(--tray)" />
          {/* Counterbalanced walnut handle */}
          <path d="M236 122 C282 122 288 188 242 194" strokeWidth="6" opacity="0.22" />
          <path d="M236 122 C282 122 288 188 242 194" />
          {/* Precision gooseneck spout */}
          <path d="M122 194 C88 186 92 122 64 106 L54 104" strokeWidth="2.2" />
          <line x1="138" y1="196" x2="226" y2="196" opacity="0.25" />
        </>
      ) : view === "spout" ? (
        <>
          <path d="M240 230 V70 H190 C190 155 150 165 110 112 L92 98" strokeWidth="2.2" fill="none" />
          <path d="M240 230 H170 C150 202 124 180 88 128 L76 112" strokeWidth="2.2" />
          <circle cx="88" cy="105" r="24" stroke="var(--brand)" strokeDasharray="4 4" strokeWidth="1.4" />
          <text x="88" y="68" textAnchor="middle" fill="var(--muted-foreground)" stroke="none" fontSize="12">8 mm precision bore</text>
        </>
      ) : view === "lid" ? (
        <>
          <circle cx="180" cy="140" r="84" fill="var(--card)" />
          <circle cx="180" cy="140" r="72" opacity="0.3" strokeDasharray="4 4" />
          <circle cx="180" cy="140" r="22" fill="var(--tray)" />
          {[148, 180, 212].map((x) => (
            <circle key={x} cx={x} cy="92" r="4" fill="var(--foreground)" opacity="0.4" stroke="none" />
          ))}
          <text x="180" y="250" textAnchor="middle" fill="var(--muted-foreground)" stroke="none" fontSize="12">3 rear steam vents · silicone seal</text>
        </>
      ) : (
        <>
          <circle cx="180" cy="136" r="88" fill="var(--card)" />
          <circle cx="180" cy="136" r="70" opacity="0.35" />
          <circle cx="180" cy="136" r="50" opacity="0.2" />
          <line x1="92" y1="242" x2="268" y2="242" stroke="var(--brand)" strokeWidth="1.4" />
          <text x="180" y="260" textAnchor="middle" fill="var(--muted-foreground)" stroke="none" fontSize="12">142 mm flat tri-ply induction base</text>
        </>
      )}
    </svg>
  );
}

export function ProductPage({
  heading = "No. 4 Gooseneck Stovetop Kettle",
  description = "Heavy-gauge 304 stainless steel with a counterbalanced walnut grip and slow-flow gooseneck spout. Built for gas, electric and induction ranges.",
  editions = [
    ["0.9 L · Standard", 11800],
    ["1.2 L · Studio", 13600],
  ],
  onAdd,
  value,
  defaultValue = editions[0]?.[0] ?? "",
  onValueChange,
  className,
  ...rest
}: ProductPageProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [activeView, setActiveView] = useState<(typeof galleryViews)[number]["id"]>("profile");
  const [finish, setFinish] = useState(finishes[0]!.id);
  const [quantity, setQuantity] = useState(1);
  const [saved, setSaved] = useState(false);
  const [added, setAdded] = useState(false);

  const edition = editions.find(([name]) => name === current) ?? editions[0];
  const unitCents = edition?.[1] ?? 11800;
  const finishObj = finishes.find((f) => f.id === finish) ?? finishes[0]!;

  return (
    <section
      data-slot="product-page"
      className={cn("mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <Breadcrumb
        items={[
          { label: "Marlow Kitchen", href: "#shop" },
          { label: "Cookware", href: "#cookware" },
          { label: heading },
        ]}
      />

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        {/* Left: Interactive gallery */}
        <div className="flex flex-col gap-3">
          <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-3xl border border-border bg-tray/80 p-6">
            <KettleArtwork view={activeView} />
            <Badge tone="outline" className="absolute start-4 top-4">
              {galleryViews.find((v) => v.id === activeView)?.label}
            </Badge>
          </div>
          <div className="grid grid-cols-4 gap-2" role="tablist" aria-label="Product gallery views">
            {galleryViews.map((v) => {
              const selected = activeView === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveView(v.id)}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-xl border p-2 text-xs transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                    selected ? "border-brand bg-brand/6 font-medium text-brand" : "border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  <div className="h-12 w-full">
                    <KettleArtwork view={v.id} />
                  </div>
                  <span className="truncate">{v.label.split(" ")[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Options, stock, delivery & accordion */}
        <div className="flex flex-col gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="success" dot>In stock · 14 left</Badge>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                <Rating readOnly value={4.8} size="sm" />
                4.8 (128 reviews)
              </span>
            </div>
            <h1 className="mt-2.5 text-2xl font-medium tracking-tight text-balance sm:text-3xl">{heading}</h1>
            <p className="mt-2 text-xl font-medium tabular-nums">{usd(unitCents)}</p>
            <p className="mt-2.5 text-[13px]/6 text-muted-foreground">{description}</p>
          </div>

          {/* Finish swatches */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Finish · <span className="text-foreground">{finishObj.label}</span>
            </span>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Finish">
              {finishes.map((f) => {
                const active = finish === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => { setFinish(f.id); setAdded(false); }}
                    className={cn(
                      "inline-flex h-9 items-center gap-2 rounded-xl border px-3 text-xs font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                      active ? "border-brand bg-brand/6 text-foreground shadow-[0_0_0_1px_var(--brand)]" : "border-border bg-card text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <span className={cn("size-3.5 rounded-full ring-1 ring-border", f.swatch)} aria-hidden />
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Capacity */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-muted-foreground">Capacity</span>
            <RadioGroup
              aria-label="Edition"
              variant="cards"
              options={editions.map(([label, cents]) => ({ value: label, label, trailing: usd(cents) }))}
              value={current}
              onValueChange={(v) => {
                change(v);
                setAdded(false);
              }}
            />
          </div>

          {/* Quantity + CTA */}
          <div className="flex flex-wrap items-end gap-3">
            <Field label="Quantity" className="w-32">
              <NumberField
                value={quantity}
                min={1}
                max={20}
                onValueChange={(v) => {
                  setQuantity(v ?? 1);
                  setAdded(false);
                }}
              />
            </Field>
            <Button
              size="lg"
              className="min-w-48 flex-1"
              onClick={() => {
                onAdd?.(current, quantity);
                setAdded(true);
              }}
            >
              {added ? <CheckIcon /> : <ShoppingBagIcon />}
              {added ? "Added to cart" : `Add to cart · ${usd(unitCents * quantity)}`}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-lg"
              aria-pressed={saved}
              aria-label={saved ? "Remove from saved" : "Save item"}
              onClick={() => setSaved((s) => !s)}
            >
              <HeartIcon className={cn(saved && "fill-current text-destructive")} />
            </Button>
          </div>

          {added ? (
            <p role="status" className="text-xs font-medium text-success">
              Added {quantity} × {heading} ({finishObj.label}, {current}) to your cart.
            </p>
          ) : null}

          {/* Delivery & guarantees */}
          <Card variant="tray" className="gap-1.5 p-2">
            <div className="grid gap-2.5 rounded-xl border border-border bg-card p-3.5 text-xs sm:grid-cols-3">
              <div className="flex items-start gap-2">
                <TruckIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                <div><p className="font-medium">Free delivery</p><p className="text-muted-foreground">Est. May 15–17</p></div>
              </div>
              <div className="flex items-start gap-2">
                <RotateCcwIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                <div><p className="font-medium">30-day returns</p><p className="text-muted-foreground">Prepaid label</p></div>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                <div><p className="font-medium">10-year warranty</p><p className="text-muted-foreground">Parts stocked</p></div>
              </div>
            </div>
          </Card>

          {/* Details accordion */}
          <Accordion defaultValue={["specs"]}>
            <AccordionItem value="specs" title="Materials and dimensions">
              0.8 mm brushed 304 stainless steel body with tri-ply ferromagnetic induction base (142 mm diameter). Hand-turned oiled American walnut grip and lid knob. Weight: 610 g empty.
            </AccordionItem>
            <AccordionItem value="care" title="Care and stove compatibility">
              Works on induction, gas, ceramic and coil cooktops. Keep gas flames within the base diameter to protect the finish. Hand wash with warm water; descale quarterly with citric acid.
            </AccordionItem>
            <AccordionItem value="shipping" title="Shipping and returns">
              Orders placed before 14:00 Pacific ship the same business day from Portland, Oregon. Unused items in original packaging can be returned within 30 days at no cost.
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </section>
  );
}
