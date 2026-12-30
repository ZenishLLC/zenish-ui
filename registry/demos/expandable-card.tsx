"use client";

import { ExpandableCard } from "@/components/ui/expandable-card";

const walks = [
  { title: "Lighthouse loop", description: "6 km, two hours", hue: "--chart-1", text: "Start at the ferry dock and keep the water on your left. The last kilometer is exposed, so bring a jacket even in July." },
  { title: "Cedar ravine", description: "4 km, shaded", hue: "--chart-2", text: "Boardwalk most of the way. The bridge at the halfway point is the best spot to stop for lunch." },
  { title: "Quarry ridge", description: "9 km, steep start", hue: "--chart-3", text: "Climb early, before the sun reaches the rock face. You can see both harbors from the top." },
];

/** A drawn view stands in for a photo. */
function View({ hue }: { hue: string }) {
  const mix = (amount: number) => `color-mix(in oklab, var(${hue}) ${amount}%, white)`;
  return (
    <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="120" height="80" fill={mix(24)} />
      <circle cx="88" cy="24" r="9" fill="white" />
      <path d="M0 56 34 30l22 18 26-24 38 34v22H0z" fill={mix(58)} />
      <path d="M0 68c34-14 76-4 120-12v24H0z" fill={mix(90)} />
    </svg>
  );
}

export default function ExpandableCardDemo() {
  return (
    <div className="flex w-full max-w-72 flex-col gap-2">
      {walks.map((walk) => (
        <ExpandableCard key={walk.title} title={walk.title} description={walk.description} media={<View hue={walk.hue} />}>
          {walk.text}
        </ExpandableCard>
      ))}
    </div>
  );
}
