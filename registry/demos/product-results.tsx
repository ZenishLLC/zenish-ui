"use client";
import { ProductResults } from "@/components/ai/product-results";
export default function ProductResultsDemo() {
  return (
    <ProductResults
      products={[
        { name: "Ridge 18", price: "$68", detail: "Weighs just 420 g" },
        { name: "Valley 22", price: "$89", detail: "Laptop sleeve" },
        { name: "Summit 28", price: "$115", detail: "Rain cover included" },
      ].map((p, i) => ({
        ...p,
        href: "https://example.org/packs/" + i,
        image: (
          <svg viewBox="0 0 60 60" className="size-12 fill-foreground dark:fill-background" aria-hidden>
            <rect x="24" y="4" width="12" height="10" rx="4" className="fill-none stroke-foreground stroke-2" />
            <rect
              x={14 - i * 2}
              y="8"
              width={32 + i * 4}
              height="46"
              rx={12 - i * 3}
              className={["fill-chart-5", "fill-chart-1", "fill-chart-4"][i]}
            />
            <path d="M23 10q-6 6-5 17v21l-4-2V23q0-10 9-13" opacity=".22" />
            <rect x="19" y="30" width="25" height="18" rx="4" opacity=".2" />
            <rect x="27" y="18" width="8" height="5" rx="1" className="fill-card dark:fill-foreground" />
            {i === 2 && <path d="M12 11h36v12H12Z" opacity=".25" />}
            <path d="M20 34h23m-4 0v4" className="stroke-card dark:stroke-foreground" />
          </svg>
        ),
      }))}
    />
  );
}
