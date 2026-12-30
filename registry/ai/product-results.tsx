"use client";
import { type ComponentProps, type ReactNode } from "react";
import { ArrowUpRightIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type ProductResultsProps = Omit<ComponentProps<"div">, keyof ProductResultsData> & ProductResultsData;
type ProductResultsData = {
  products: { name: string; price: string; image: ReactNode; detail: string; href: string }[];
};
export function ProductResults({ products, className, ...props }: ProductResultsProps) {
  return (
    <Card
      data-slot="product-results"
      className={cn("w-full max-w-md divide-y text-sm wrap-anywhere", className)}
      {...props}
    >
      {products.map((p) => (
        <a
          key={p.href}
          href={p.href}
          className="group flex items-center gap-3 px-(--pad) py-3.5 first:rounded-t-2xl last:rounded-b-2xl transition-colors hover:bg-accent"
        >
          <span className="grid size-14 shrink-0 place-items-center rounded-lg bg-tray">{p.image}</span>
          <span className="grow font-medium">
            {p.name}
            <span className="mt-0.5 block text-[13px] font-normal text-muted-foreground">{p.detail}</span>
          </span>
          <span className="shrink-0 font-medium whitespace-nowrap tabular-nums">{p.price}</span>
          <ArrowUpRightIcon className="size-3.5 shrink-0 text-muted-foreground group-hover:text-brand" />
        </a>
      ))}
    </Card>
  );
}
