"use client";
import { type ComponentProps, type ReactNode } from "react";
import { ArrowUpRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type ProductResultsProps = Omit<ComponentProps<"div">, keyof ProductResultsData> & ProductResultsData;
type ProductResultsData = {
  products: { name: string; price: string; image: ReactNode; detail: string; href: string }[];
};
export function ProductResults({ products, className, ...props }: ProductResultsProps) {
  return (
    <div
      data-slot="product-results"
      className={cn("grid w-full max-w-sm gap-1 text-sm wrap-anywhere", className)}
      {...props}
    >
      {products.map((p) => (
        <a
          key={p.href}
          href={p.href}
          className="group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-accent"
        >
          <span className="grid size-16 shrink-0 place-items-center rounded-lg bg-tray">{p.image}</span>
          <span className="grow font-medium">
            {p.name}
            <span className="mt-1 block text-xs font-normal text-muted-foreground">{p.detail}</span>
          </span>
          <span className="font-medium tabular-nums">{p.price}</span>
          <ArrowUpRightIcon className="size-3.5 shrink-0 text-muted-foreground group-hover:text-brand" />
        </a>
      ))}
    </div>
  );
}
