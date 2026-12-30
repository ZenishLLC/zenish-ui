"use client";
import { StockCard } from "@/components/ai/stock-card";
export default function StockCardDemo() {
  return (
    <StockCard
      company="Cove Paper"
      symbol="CVP"
      ranges={[
        { period: "1D", prices: [70.2, 70.4, 70.28, 70.6, 70.52, 70.84, 70.32, 70.5, 70.22, 70.14, 70.35, 70.44, 70.95, 71.14, 71, 71.26, 71.14, 71.73, 71.6, 71.92, 72.1, 71.88, 71.9, 71.65, 71.78, 71.6, 71.98, 72.3, 72.16, 72.44, 72.36, 72.1, 72] },
        { period: "1W", prices: [75, 74, 72, 74, 73, 71, 70, 69, 68, 71, 72] },
        { period: "1M", prices: [58, 59, 61, 59, 63, 64, 68, 74, 71, 72] },
      ]}
    />
  );
}
