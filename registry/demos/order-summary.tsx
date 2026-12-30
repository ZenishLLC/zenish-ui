import { OrderSummary } from "@/components/blocks/order-summary";
import { toast } from "@/components/ui/toast";

export default function OrderSummaryDemo() {
  return <OrderSummary onReceipt={() => void toast({ title: "Receipt saved", description: "MK-9048.pdf is in your downloads." })} />;
}
