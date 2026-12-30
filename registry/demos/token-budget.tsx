"use client";
import { TokenBudget } from "@/components/ai/token-budget";
export default function TokenBudgetDemo() {
  return <TokenBudget input={12400} output={6700} limit={32000} />;
}
