"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup as RadioTiles } from "@base-ui/react/radio-group";
import { CheckIcon, HeartIcon } from "lucide-react";
import { type ComponentProps, type ReactNode, useState } from "react";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { Rating } from "@/components/ui/rating";
import { useAgentValue } from "@/hooks/use-agent-value";
import { ProductArt } from "@/lib/product-art";
import { cn } from "@/lib/utils";

const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: cents % 100 ? 2 : 0 });

export type ProductFinish = {
  name: string;
  /** Swatch color, as it looks in real life. */
  color: string;
  /** Pictures in this finish, the main one first. */
  images: { label: string; image: ReactNode }[];
};

export type ProductPageProps = Omit<ComponentProps<"section">, "defaultValue"> & {
  heading?: string;
  description?: string;
  /** Size or version, with its price in cents. */
  editions?: [string, number][];
  finishes?: ProductFinish[];
  rating?: { score: number; count: number };
  /** Short promises next to the button: delivery, returns, warranty. */
  facts?: { label: string; value: string }[];
  details?: { title: string; text: string }[];
  /** May return a promise. The button waits for it before it says the item was added. */
  onAdd?: (edition: string, quantity: number, finish: string) => void | Promise<void>;
  /** The chosen edition. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};

const kettleShots = (color: string) => [
  { label: "The whole kettle", image: <ProductArt name="kettle" color={color} /> },
  { label: "The spout", image: <ProductArt name="kettle" color={color} viewBox="44 150 150 180" /> },
  { label: "The lid", image: <ProductArt name="kettle" color={color} viewBox="128 142 150 180" /> },
  { label: "The handle", image: <ProductArt name="kettle" color={color} viewBox="204 196 145 174" /> },
];
const kettleFinishes: ProductFinish[] = [
  { name: "Graphite", color: "oklch(0.37 0.008 260)" },
  { name: "Steel", color: "oklch(0.76 0.006 250)" },
  { name: "Sand", color: "oklch(0.82 0.045 78)" },
  { name: "Moss", color: "oklch(0.46 0.045 145)" },
].map((finish) => ({ ...finish, images: kettleShots(finish.color) }));

const choice = "cursor-default outline-none transition-shadow duration-150 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring";

export function ProductPage({
  heading = "Gooseneck stovetop kettle",
  description = "Pours as slowly as you like. The long neck gives you control for coffee, and the walnut handle stays cool on any stove.",
  editions = [
    ["0.9 liters", 11800],
    ["1.2 liters", 13600],
  ],
  finishes = kettleFinishes,
  rating = { score: 4.8, count: 128 },
  facts = [
    { label: "Delivery", value: "Free, May 15 to 17" },
    { label: "Returns", value: "Free for 30 days" },
    { label: "Warranty", value: "Ten years, spare parts included" },
  ],
  details = [
    { title: "Size and materials", text: "Brushed 304 steel with an oiled walnut handle and lid knob. The base is 14 cm wide. It weighs 610 g empty." },
    { title: "Stoves and care", text: "Works on gas, induction, ceramic and electric coils. Keep the flame smaller than the base. Wash by hand, and descale it every few months." },
    { title: "Sending it back", text: "Tell us within 30 days and we email a label. We refund you the day it reaches us." },
  ],
  onAdd,
  value,
  defaultValue = editions[0]?.[0] ?? "",
  onValueChange,
  className,
  ...props
}: ProductPageProps) {
  const [edition, setEdition] = useAgentValue(value, defaultValue, onValueChange);
  const [finishName, setFinishName] = useState(finishes[0]?.name ?? "");
  const [shot, setShot] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [saved, setSaved] = useState(false);
  const [state, setState] = useState<"idle" | "adding" | "added" | "failed">("idle");
  const finish = finishes.find((entry) => entry.name === finishName) ?? finishes[0];
  const images = finish?.images ?? [];
  const cents = (editions.find(([name]) => name === edition) ?? editions[0])?.[1] ?? 0;

  async function add() {
    setState("adding");
    try {
      await onAdd?.(edition, quantity, finishName);
      setState("added");
    } catch {
      setState("failed");
    }
  }

  return (
    <section data-slot="product-page" className={cn("mx-auto w-full max-w-6xl px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)} {...props}>
      <Breadcrumb items={[{ label: "Marlow Kitchen", href: "#shop" }, { label: "Kettles", href: "#kettles" }, { label: heading }]} />

      <div className="mt-6 grid items-start gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="grid gap-3 sm:grid-cols-[4.5rem_minmax(0,1fr)] lg:sticky lg:top-8">
          <div role="group" aria-label="Pictures" className="flex gap-2.5 max-sm:order-last sm:flex-col">
            {images.map((entry, i) => (
              <button
                key={entry.label}
                type="button"
                aria-label={entry.label}
                aria-pressed={shot === i}
                onClick={() => setShot(i)}
                className={cn(choice, "aspect-4/5 w-full max-w-18 overflow-hidden rounded-lg aria-pressed:shadow-[0_0_0_2px_var(--background),0_0_0_3.5px_var(--foreground)] [&>*]:size-full [&>*]:object-cover")}
              >
                {entry.image}
              </button>
            ))}
          </div>
          <div className="aspect-4/5 overflow-hidden rounded-3xl bg-tray [&>*]:size-full [&>*]:object-cover">{images[shot]?.image}</div>
        </div>

        <div className="lg:py-4">
          <h1 className="text-3xl/[1.1] font-medium tracking-[-0.03em] text-balance sm:text-4xl/[1.08]">{heading}</h1>
          <div className="mt-4 flex items-center justify-between gap-4">
            <p className="text-xl tabular-nums">{usd(cents)}</p>
            <a href="#reviews" className="flex items-center gap-2 rounded-sm text-[13px] text-muted-foreground tabular-nums outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              <Rating readOnly value={rating.score} size="sm" /> {rating.count} reviews
            </a>
          </div>
          <p className="mt-6 max-w-md text-base/7 text-pretty text-muted-foreground">{description}</p>

          <div className="mt-8 grid gap-7">
            <div>
              <p className="mb-3">
                Finish <span className="ms-2 text-muted-foreground">{finish?.name}</span>
              </p>
              <RadioTiles aria-label="Finish" value={finishName} onValueChange={(next) => setFinishName(next as string)} className="flex gap-3.5 ps-1">
                {finishes.map((entry) => (
                  <Radio.Root
                    key={entry.name}
                    value={entry.name}
                    aria-label={entry.name}
                    style={{ background: entry.color }}
                    className={cn(choice, "size-8 rounded-full ring-1 ring-black/12 ring-inset data-checked:shadow-[0_0_0_2.5px_var(--background),0_0_0_4px_var(--foreground)]")}
                  />
                ))}
              </RadioTiles>
            </div>
            <div>
              <p className="mb-3">Size</p>
              <RadioTiles aria-label="Size" value={edition} onValueChange={(next) => setEdition(next as string)} className="grid grid-cols-2 gap-2.5">
                {editions.map(([name, price]) => (
                  <Radio.Root key={name} value={name} className={cn(choice, "flex h-12 items-center justify-between gap-3 rounded-xl border border-input bg-card px-4 data-checked:border-foreground data-checked:shadow-[0_0_0_1px_var(--foreground)]")}>
                    {name} <span className="text-muted-foreground tabular-nums">{usd(price)}</span>
                  </Radio.Root>
                ))}
              </RadioTiles>
            </div>
            <div className="flex gap-2.5">
              <NumberField aria-label="Quantity" className="w-28 shrink-0 [&_[role=group]]:h-10 [&_[role=group]]:rounded-xl" value={quantity} min={1} max={20} onValueChange={(next) => setQuantity(next ?? 1)} />
              <Button size="lg" className="min-w-0 flex-1" loading={state === "adding"} onClick={add}>
                {state === "added" ? <CheckIcon /> : null}
                {state === "added" ? "In your bag" : "Add to bag"}
              </Button>
              <Button variant="outline" size="icon-lg" aria-pressed={saved} aria-label={saved ? "Remove from saved" : "Save for later"} onClick={() => setSaved(!saved)}>
                <HeartIcon className={cn(saved && "fill-current")} />
              </Button>
            </div>
          </div>
          <p role="status" className={cn("mt-2 min-h-5 text-[13px]", state === "failed" ? "text-destructive" : "text-muted-foreground")}>
            {state === "added" ? `${quantity} × ${heading}, ${finishName.toLowerCase()}, ${edition}` : state === "failed" ? "That did not work. Check your connection and try again." : ""}
          </p>

          <dl className="mt-3">
            {facts.map((fact) => (
              <div key={fact.label} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 border-t border-border py-3">
                <dt className="text-muted-foreground">{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
          <Accordion className="border-t border-border">
            {details.map((entry) => (
              <AccordionItem key={entry.title} value={entry.title} title={entry.title}>
                {entry.text}
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
