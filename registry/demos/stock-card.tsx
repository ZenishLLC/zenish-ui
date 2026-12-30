"use client";
import { StockCard } from "@/components/ai/stock-card";
export default function StockCardDemo() {
  return (
    <StockCard
      company="Cove Paper"
      symbol="CVP"
      ranges={[
        { period: "1D", prices: [62, 64, 63, 65, 64, 62, 61, 63, 66, 65, 68, 67, 68, 71, 70, 73, 72] },
        { period: "1W", prices: [75, 74, 72, 74, 73, 71, 70, 69, 68, 71, 72] },
        { period: "1M", prices: [58, 59, 61, 59, 63, 64, 68, 74, 71, 72] },
      ]}
    />
  );
}
