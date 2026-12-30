import { TextShimmer } from "@/components/ui/text-shimmer";

export default function TextShimmerDemo() {
  return (
    <div className="flex flex-col items-center gap-3 text-sm">
      <TextShimmer className="text-base font-medium">Reading 14 documents</TextShimmer>
      <p className="text-[13px] text-muted-foreground">Usually takes about a minute</p>
    </div>
  );
}
