"use client";

import { ShoppingBagIcon } from "lucide-react";
import { type ComponentProps, type ReactNode, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { EmptyState } from "@/components/ui/empty-state";
import { NumberField } from "@/components/ui/number-field";
import { Progress } from "@/components/ui/progress";
import { useAgentValue } from "@/hooks/use-agent-value";
import { ProductArt } from "@/lib/product-art";
import { cn } from "@/lib/utils";

const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

export type CartItem = {
  id: string;
  name: string;
  variant?: string;
  cents: number;
  quantity: number;
  /** An `<img>` or your own picture component. */
  image?: ReactNode;
};

export type CartDrawerProps = Omit<ComponentProps<"section">, "defaultValue"> & {
  heading?: string;
  /** Where the checkout button goes. */
  href?: string;
  defaultOpen?: boolean;
  /** Orders from this amount ship free. 0 hides the hint. */
  freeShippingFrom?: number;
  /** Shipping in cents below that amount. */
  shipping?: number;
  /** Products shown on the page behind the drawer. */
  suggestions?: CartItem[];
  value?: CartItem[];
  defaultValue?: CartItem[];
  onValueChange?: (next: CartItem[]) => void;
};

const inBag: CartItem[] = [
  { id: "kettle", name: "Gooseneck stovetop kettle", variant: "Graphite, 0.9 liters", cents: 11800, quantity: 1, image: <ProductArt name="kettle" /> },
  { id: "cups", name: "Stoneware espresso cup set", variant: "Speckled clay", cents: 3800, quantity: 1, image: <ProductArt name="cups" /> },
  { id: "dish", name: "Covered butter dish", variant: "Cream and blue", cents: 2900, quantity: 1, image: <ProductArt name="butter-dish" /> },
];
const alsoLiked: CartItem[] = [
  { id: "board", name: "End-grain oak board", variant: "40 cm", cents: 7400, quantity: 1, image: <ProductArt name="board" /> },
  { id: "carafe", name: "Ribbed glass carafe", variant: "650 ml", cents: 4600, quantity: 1, image: <ProductArt name="carafe" /> },
  { id: "apron", name: "Washed linen apron", variant: "One size", cents: 5400, quantity: 1, image: <ProductArt name="apron" /> },
];

const picture = "overflow-hidden bg-tray [&>*]:size-full [&>*]:object-cover";

export function CartDrawer({ heading = "Your bag", href = "#checkout", defaultOpen = false, freeShippingFrom = 20000, shipping = 900, suggestions = alsoLiked, value, defaultValue = inBag, onValueChange, className, ...props }: CartDrawerProps) {
  const [items, setItems] = useAgentValue(value, defaultValue, onValueChange);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.cents, 0);
  const missing = Math.max(0, freeShippingFrom - subtotal);
  const [open, setOpen] = useState(defaultOpen);

  const add = (item: CartItem) => {
    const known = items.some((entry) => entry.id === item.id);
    setItems(known ? items.map((entry) => (entry.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry)) : [...items, item]);
    setOpen(true);
  };

  return (
    <section data-slot="cart-drawer" className={cn("mx-auto min-h-dvh w-full max-w-6xl px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10", className)} {...props}>
      <Drawer open={open} onOpenChange={setOpen}>
        <header className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-medium tracking-tight">Goes well together</h1>
          <DrawerTrigger render={<Button variant="outline" />}>
            <ShoppingBagIcon /> View cart ({count})
          </DrawerTrigger>
        </header>
        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3">
          {suggestions.map((item) => (
            <li key={item.id}>
              <div className={cn(picture, "aspect-4/5 rounded-2xl")}>{item.image}</div>
              <div className="mt-3.5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-medium">{item.name}</h2>
                  <p className="mt-0.5 text-muted-foreground tabular-nums">{usd(item.cents)}</p>
                </div>
                <Button variant="outline" size="sm" aria-label={`Add ${item.name}`} onClick={() => add(item)}>
                  Add
                </Button>
              </div>
            </li>
          ))}
        </ul>

        <DrawerContent className="w-[min(27rem,100%)]">
          <DrawerHeader>
            <DrawerTitle className="text-lg tracking-tight">{heading}</DrawerTitle>
          </DrawerHeader>
          <DrawerBody>
            {items.length ? (
              <>
                {freeShippingFrom ? (
                  <Progress
                    size="sm"
                    className="pb-5"
                    value={Math.min(100, (subtotal / freeShippingFrom) * 100)}
                    label={missing ? `${usd(missing)} more for free shipping` : "Shipping is free"}
                    valueLabel={null}
                  />
                ) : null}
                <ul className="border-t border-border">
                  {items.map((item) => (
                    <li key={item.id} className="grid grid-cols-[5rem_minmax(0,1fr)] gap-4 border-b border-border py-4 last:border-0">
                      <div className={cn(picture, "aspect-4/5 rounded-xl")}>{item.image}</div>
                      <div className="flex flex-col">
                        <div className="flex justify-between gap-3">
                          <p className="font-medium text-pretty">{item.name}</p>
                          <p className="shrink-0 tabular-nums">{usd(item.cents * item.quantity)}</p>
                        </div>
                        {item.variant ? <p className="text-[13px] text-muted-foreground">{item.variant}</p> : null}
                        <div className="mt-auto flex items-center justify-between pt-3">
                          <NumberField
                            className="w-24"
                            min={1}
                            max={99}
                            aria-label={`Quantity of ${item.name}`}
                            value={item.quantity}
                            onValueChange={(next) => setItems(items.map((entry) => (entry.id === item.id ? { ...entry, quantity: next ?? 1 } : entry)))}
                          />
                          <Button size="sm" variant="ghost" className="-me-2.5 text-muted-foreground" aria-label={`Remove ${item.name}`} onClick={() => setItems(items.filter((entry) => entry.id !== item.id))}>
                            Remove
                          </Button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <EmptyState className="py-20" title="Your bag is empty" description="Things you add will wait for you here." action={<DrawerClose render={<Button variant="outline" />}>Keep looking</DrawerClose>} />
            )}
          </DrawerBody>
          {items.length ? (
            <DrawerFooter className="flex-col items-stretch gap-4 border-t border-border">
              <dl className="grid gap-1.5">
                <div className="flex justify-between text-[13px] text-muted-foreground">
                  <dt>Shipping</dt>
                  <dd className="tabular-nums">{missing ? usd(shipping) : "Free"}</dd>
                </div>
                <div className="flex items-baseline justify-between text-base font-medium">
                  <dt>Total</dt>
                  <dd>
                    <output role="status" className="tabular-nums">{usd(subtotal + (missing ? shipping : 0))}</output>
                  </dd>
                </div>
              </dl>
              <ButtonLink href={href} size="lg">Go to checkout</ButtonLink>
            </DrawerFooter>
          ) : null}
        </DrawerContent>
      </Drawer>
    </section>
  );
}
