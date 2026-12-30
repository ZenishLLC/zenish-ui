import { Stat, StatGroup } from "@/components/ui/stat";

export default function StatDemo() {
  return (
    <StatGroup className="max-w-md">
      <Stat label="Revenue" value="$48,210" change={0.124} comparison="vs. January" />
      <Stat label="New customers" value="312" change={0.031} comparison="vs. January" />
      <Stat label="Churn" value="1.8%" change={-0.22} lowerIsBetter comparison="vs. January" />
      <Stat label="Refund time" value="2.4 days" change={0.09} lowerIsBetter comparison="vs. January" />
    </StatGroup>
  );
}
