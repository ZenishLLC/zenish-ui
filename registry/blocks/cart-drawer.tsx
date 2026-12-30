"use client";

import { ArrowRightIcon, PlusIcon, RotateCcwIcon, ShoppingBagIcon, TagIcon, Trash2Icon, TruckIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { NumberField } from "@/components/ui/number-field";
import { Progress } from "@/components/ui/progress";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
const FREE_SHIPPING_CENTS = 15000;

export type CartItem = {
  id: string;
  name: string;
  variant?: string;
  cents: number;
  quantity: number;
};

export type CartDrawerProps = Omit<
  ComponentProps<"section">,
  "heading" | "href" | "defaultOpen" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  href?: string;
  defaultOpen?: boolean;
  value?: CartItem[];
  defaultValue?: CartItem[];
  onValueChange?: (next: CartItem[]) => void;
};

const defaultCart: CartItem[] = [
  { id: "kettle", name: "Gooseneck stovetop kettle", variant: "0.9 L · Matte Graphite", cents: 11800, quantity: 1 },
  { id: "mug", name: "Stoneware espresso cup set", variant: "Speckled clay · Set of 2", cents: 3800, quantity: 1 },
  { id: "dish", name: "Covered butter dish", variant: "Matte ash glaze", cents: 2900, quantity: 1 },
];

const quickShelf: CartItem[] = [
  { id: "board", name: "End-grain white oak board", variant: "40 cm · Oiled oak", cents: 7400, quantity: 1 },
  { id: "apron", name: "Washed flax work apron", variant: "240 gsm · Slate", cents: 5400, quantity: 1 },
  { id: "carafe", name: "Ribbed glass pour carafe", variant: "650 ml · Borosilicate", cents: 4600, quantity: 1 },
];

export function CartDrawer({
  heading = "Your bag",
  href = "#checkout",
  defaultOpen = false,
  value,
  defaultValue = defaultCart,
  onValueChange,
  className,
  ...rest
}: CartDrawerProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState("");

  const itemCount = current.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = current.reduce((sum, item) => sum + item.quantity * item.cents, 0);
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const afterDiscount = subtotal - discount;
  const shipping = current.length === 0 ? 0 : afterDiscount >= FREE_SHIPPING_CENTS ? 0 : 900;
  const total = afterDiscount + shipping;
  const remainingForFree = Math.max(0, FREE_SHIPPING_CENTS - afterDiscount);
  const shippingPct = Math.min(100, (afterDiscount / FREE_SHIPPING_CENTS) * 100);

  function addShelfItem(item: CartItem) {
    const exists = current.find((entry) => entry.id === item.id);
    change(
      exists
        ? current.map((entry) => (entry.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry))
        : [...current, item],
    );
  }

  function applyPromo() {
    if (promoInput.trim().toUpperCase() === "KILN10") {
      setPromoApplied(true);
      setPromoError("");
    } else {
      setPromoError("Try code KILN10 for 10% off.");
    }
  }

  return (
    <section
      data-slot="cart-drawer"
      className={cn("min-h-dvh w-full bg-tray/50 px-4 py-8 text-sm [overflow-wrap:anywhere] sm:px-6", className)}
      {...rest}
    >
      <Drawer defaultOpen={defaultOpen}>
        {/* Grounded storefront shelf backdrop */}
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
          <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-5 py-4 shadow-xs">
            <div>
              <h1 className="text-lg font-medium tracking-tight">Kiln & Timber</h1>
              <p className="text-xs text-muted-foreground">Free domestic delivery on orders over $150.</p>
            </div>
            <DrawerTrigger render={<Button />}>
              <ShoppingBagIcon />
              View cart ({itemCount}) · {usd(subtotal)}
            </DrawerTrigger>
          </header>

          <div>
            <h2 className="mb-3 text-xs font-medium text-muted-foreground">Frequently paired items</h2>
            <div className="grid gap-3.5 sm:grid-cols-3">
              {quickShelf.map((item) => (
                <Card key={item.id} className="justify-between gap-4 p-4">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{item.variant}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium tabular-nums">{usd(item.cents)}</span>
                    <Button variant="outline" size="xs" onClick={() => addShelfItem(item)}>
                      <PlusIcon /> Add
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium">Ready to review your items?</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {itemCount} {itemCount === 1 ? "item" : "items"} currently in your bag · Subtotal {usd(subtotal)}
                </p>
              </div>
              <DrawerTrigger render={<Button variant="outline" size="sm" />}>
                Open bag drawer <ArrowRightIcon className="rtl:-scale-x-100" />
              </DrawerTrigger>
            </div>
          </Card>
        </div>

        <DrawerContent className="w-[min(27rem,100%)]">
          <DrawerHeader>
            <div className="flex items-center gap-2">
              <DrawerTitle>{heading}</DrawerTitle>
              <Badge tone="neutral" size="sm">{itemCount}</Badge>
            </div>
            <DrawerDescription>Adjust quantities or apply a studio promo code before checkout.</DrawerDescription>
          </DrawerHeader>

          {/* Free shipping threshold */}
          {current.length > 0 ? (
            <div className="mx-5 mb-3 rounded-xl border border-border bg-tray/70 p-3">
              <Progress
                size="sm"
                tone={remainingForFree === 0 ? "success" : "brand"}
                value={shippingPct}
                label={
                  <span className="inline-flex items-center gap-1.5 text-xs">
                    <TruckIcon className="size-3.5 text-muted-foreground" aria-hidden />
                    {remainingForFree === 0 ? "Free standard shipping unlocked" : `Add ${usd(remainingForFree)} for free shipping`}
                  </span>
                }
                valueLabel={remainingForFree === 0 ? "Free" : "$9.00"}
              />
            </div>
          ) : null}

          <DrawerBody>
            {current.length ? (
              <ul className="divide-y divide-border">
                {current.map((item) => (
                  <li key={item.id} className="flex flex-col gap-3 py-4 first:pt-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium">{item.name}</p>
                        {item.variant ? <p className="text-xs text-muted-foreground">{item.variant}</p> : null}
                      </div>
                      <span className="shrink-0 font-medium tabular-nums">{usd(item.cents * item.quantity)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <NumberField
                        className="max-w-28"
                        min={1}
                        max={99}
                        aria-label={`Quantity of ${item.name}`}
                        value={item.quantity}
                        onValueChange={(qty) =>
                          change(current.map((entry) => (entry.id === item.id ? { ...entry, quantity: qty ?? 1 } : entry)))
                        }
                      />
                      <Button
                        size="xs"
                        variant="ghost"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => change(current.filter((entry) => entry.id !== item.id))}
                      >
                        <Trash2Icon /> Remove
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                className="py-12"
                icon={<ShoppingBagIcon />}
                title="Your bag is empty"
                description="Add pieces from the catalog to start an order."
                action={
                  <Button variant="outline" size="sm" onClick={() => change(defaultCart)}>
                    <RotateCcwIcon /> Restore sample items
                  </Button>
                }
              />
            )}
          </DrawerBody>

          <DrawerFooter className="flex-col gap-3 border-t border-border bg-card">
            {current.length > 0 ? (
              <>
                <form
                  method="post"
                  className="flex gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    applyPromo();
                  }}
                >
                  <Input
                    inputSize="sm"
                    aria-label="Promo code"
                    placeholder="Promo code (KILN10)"
                    value={promoInput}
                    onValueChange={(next) => { setPromoInput(next); setPromoError(""); }}
                  />
                  <Button type="submit" variant="outline" size="sm">
                    <TagIcon /> Apply
                  </Button>
                </form>
                {promoError ? <p className="text-xs text-destructive">{promoError}</p> : null}
              </>
            ) : null}

            <dl className="flex flex-col gap-1.5 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">{usd(subtotal)}</dd>
              </div>
              {discount > 0 ? (
                <div className="flex justify-between text-success">
                  <dt>Promo (KILN10 · 10%)</dt>
                  <dd className="tabular-nums">−{usd(discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between text-muted-foreground">
                <dt>Estimated shipping</dt>
                <dd className="tabular-nums">{shipping === 0 ? "Free" : usd(shipping)}</dd>
              </div>
              <div className="mt-1 flex justify-between border-t border-border pt-2 text-sm font-medium">
                <dt>Estimated total</dt>
                <dd>
                  <output role="status" className="tabular-nums">{usd(total)}</output>
                </dd>
              </div>
            </dl>

            {current.length > 0 ? (
              <a href={href} className={cn(buttonVariants({ size: "lg" }), "w-full")}>
                Proceed to checkout <ArrowRightIcon className="rtl:-scale-x-100" />
              </a>
            ) : null}
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </section>
  );
}
