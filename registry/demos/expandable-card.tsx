"use client";

import { ExpandableCard } from "@/components/ui/expandable-card";

const walks = [
  { title: "Lighthouse loop", description: "6 km, two hours", hue: "--chart-1", path: "M22 60C30 30 52 18 74 24s30 22 16 34-40 14-68 2z", text: "Start at the ferry dock and keep the water on your left. The last kilometer is exposed, so bring a jacket even in July." },
  { title: "Cedar ravine", description: "4 km, shaded", hue: "--chart-2", path: "M14 20c22 4 18 22 36 24s22-14 34-8 8 22 24 28", text: "Boardwalk most of the way. The bridge at the halfway point is the best spot to stop for lunch." },
  { title: "Quarry ridge", description: "9 km, steep start", hue: "--chart-4", path: "M18 66 34 44l12 6 14-26 16 10 28-18", text: "Climb early, before the sun reaches the rock face. You can see both harbors from the top." },
];

/** A small route map: height lines underneath, the walk on top. */
function RouteMap({ hue, path }: { hue: string; path: string }) {
  const [start = "0", y = "0"] = path.slice(1).split(/[ C]|c|l/);
  return (
    <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden>
      <rect width="120" height="80" fill={`color-mix(in oklab, var(${hue}) 14%, white)`} />
      {[34, 25, 16, 8].map((r) => (
        <ellipse key={r} cx="70" cy="40" rx={r * 1.7} ry={r} transform="rotate(-18 70 40)" stroke={`color-mix(in oklab, var(${hue}) 38%, white)`} />
      ))}
      <path d={path} stroke={`color-mix(in oklab, var(${hue}) 88%, black)`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={start} cy={y} r="4.5" fill="white" stroke={`color-mix(in oklab, var(${hue}) 88%, black)`} strokeWidth="2.5" />
    </svg>
  );
}

export default function ExpandableCardDemo() {
  return (
    <div className="flex w-full max-w-72 flex-col gap-2">
      {walks.map((walk) => (
        <ExpandableCard key={walk.title} title={walk.title} description={walk.description} media={<RouteMap hue={walk.hue} path={walk.path} />}>
          {walk.text}
        </ExpandableCard>
      ))}
    </div>
  );
}
