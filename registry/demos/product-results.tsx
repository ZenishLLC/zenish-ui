"use client";
import { ProductResults } from "@/components/ai/product-results";
export default function ProductResultsDemo() {
  return (
    <ProductResults
      products={[
        { name: "Ridge 18", price: "$68", detail: "Lightest · 420 g" },
        { name: "Valley 22", price: "$89", detail: "Padded laptop sleeve" },
        { name: "Summit 28", price: "$115", detail: "Rain cover included" },
      ].map((p, i) => ({
        ...p,
        href: "https://example.org/packs/" + i,
        image: (
          <svg viewBox="0 0 60 60" className="size-14" aria-hidden>
            <rect x="24" y="4" width="12" height="10" rx="4" className="fill-none stroke-foreground stroke-2" />
            <rect
              x={14 - i * 2}
              y="8"
              width={32 + i * 4}
              height="46"
              rx={12 - i * 3}
              className={i === 1 ? "fill-brand" : "fill-foreground/75"}
            />
            <rect x="17" y={29 - i * 3} width="26" height="20" rx="5" className="fill-card/25" />
            <path d="M20 34h20" className="stroke-card" />
          </svg>
        ),
      }))}
    />
  );
}
