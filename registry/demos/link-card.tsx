import { MapIcon } from "lucide-react";
import { LinkCard } from "@/components/ui/link-card";

export default function LinkCardDemo() {
  return (
    <div className="w-full max-w-96">
      <p className="mb-3 text-sm">This is the walk I was telling you about:</p>
      <LinkCard
        href="#trail"
        title="Lighthouse loop, 6 km"
        description="An easy path along the water, with a café at the halfway point."
        site="walks.example"
        icon={<MapIcon />}
        media={
          <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice">
            <rect width="120" height="120" fill="color-mix(in oklab, var(--chart-1) 26%, white)" />
            <path d="M52 34h16l5 56H47z" fill="white" />
            <path d="M50 54h20l1 12H49zM55 22h10v12H55z" fill="var(--chart-4)" />
            <path d="M0 88q30-12 60 0t60 0v32H0z" fill="var(--chart-1)" />
          </svg>
        }
      />
    </div>
  );
}
