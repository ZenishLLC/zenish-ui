import { Card } from "@/components/ui/card";
import { Stat } from "@/components/ui/stat";

export default function StatDemo() {
  return (
    <Card className="grid w-full max-w-md grid-cols-2 gap-px overflow-hidden bg-border">
      <Stat className="bg-card p-4" label="Revenue" value="$48,210" change={0.124} comparison="vs. January" />
      <Stat className="bg-card p-4" label="New customers" value="312" change={0.031} comparison="vs. January" />
      <Stat className="bg-card p-4" label="Churn" value="1.8%" change={-0.22} lowerIsBetter comparison="vs. January" />
      <Stat className="bg-card p-4" label="Refund time" value="2.4 days" change={0.09} lowerIsBetter comparison="vs. January" />
    </Card>
  );
}
