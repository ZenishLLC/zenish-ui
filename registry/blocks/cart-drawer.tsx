"use client";
import { Button, buttonVariants } from "@/components/ui/button";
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
import { NumberField } from "@/components/ui/number-field";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { ShoppingBagIcon } from "lucide-react";
import { type ComponentProps } from "react";
const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
export type CartDrawerProps = Omit<
  ComponentProps<"section">,
  "heading" | "href" | "defaultOpen" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  href?: string;
  defaultOpen?: boolean;
  value?: { id: string; name: string; cents: number; quantity: number }[];
  defaultValue?: { id: string; name: string; cents: number; quantity: number }[];
  onValueChange?: (next: { id: string; name: string; cents: number; quantity: number }[]) => void;
};
export function CartDrawer({
  heading = "Shopping cart",
  href = "/checkout",
  defaultOpen = false,
  value,
  defaultValue = [
    { id: "estuary", name: "Estuary, issue 8", cents: 2400, quantity: 1 },
    { id: "atlas", name: "Pocket atlas", cents: 1250, quantity: 2 },
  ],
  onValueChange,
  className,
  ...rest
}: CartDrawerProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const total = current.reduce((sum, p) => sum + p.quantity * p.cents, 0);
  return (
    <section
      data-slot="cart-drawer"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-md flex justify-center",
        className,
      )}
      {...rest}
    >
      <Drawer defaultOpen={defaultOpen}>
        <DrawerTrigger render={<Button size="lg" />}>
          <ShoppingBagIcon />
          View cart ({current.reduce((n, p) => n + p.quantity, 0)})
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{heading}</DrawerTitle>
            <DrawerDescription>Shipping is calculated at checkout.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            {current.length ? (
              current.map((p) => (
                <div key={p.id} className="grid gap-3 border-t py-5">
                  <div className="flex justify-between gap-3">
                    <p className="font-medium">{p.name}</p>
                    <span className="tabular-nums">{usd(p.cents * p.quantity)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <NumberField
                      className="max-w-32"
                      min={1}
                      max={99}
                      aria-label={"Quantity of " + p.name}
                      value={p.quantity}
                      onValueChange={(quantity) =>
                        change(current.map((x) => (x.id === p.id ? { ...x, quantity: quantity ?? 1 } : x)))
                      }
                    />
                    <Button
                      aria-label={"Remove " + p.name}
                      variant="ghost"
                      onClick={() => change(current.filter((x) => x.id !== p.id))}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <p role="status">Your cart is empty.</p>
            )}
          </DrawerBody>
          <DrawerFooter className="flex-col">
            <p className="mb-4 flex justify-between font-medium">
              Subtotal <output>{usd(total)}</output>
            </p>
            {current.length > 0 && (
              <a href={href} className={buttonVariants({ size: "lg" })}>
                Checkout
              </a>
            )}
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </section>
  );
}
