import { PricingCalculator } from "@/components/blocks/pricing-calculator";
import { toast } from "@/components/ui/toast";

export default function PricingCalculatorDemo() {
  return <PricingCalculator onSelect={(seats, total, period) => toast({ title: `${seats} editors, $${total} billed ${period}` })} />;
}
