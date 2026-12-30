import { BorderBeam } from "@/components/ui/border-beam";
import { TextShimmer } from "@/components/ui/text-shimmer";

export default function BorderBeamDemo() {
  return (
    <div className="relative w-full max-w-72 rounded-2xl border border-border bg-card p-4 shadow-sm">
      <TextShimmer className="text-sm font-medium">Building your report</TextShimmer>
      <p className="mt-0.5 text-[13px] text-muted-foreground">Comparing 12 months of orders</p>
      <BorderBeam />
    </div>
  );
}
