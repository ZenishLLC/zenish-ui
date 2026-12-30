"use client";

import { LockIcon, TimerIcon } from "lucide-react";
import { SpotlightCard } from "@/components/ui/spotlight-card";

const features = [
  { icon: <LockIcon />, title: "Private by default", text: "Only people you invite can open a file." },
  { icon: <TimerIcon />, title: "Expiring links", text: "Share for an hour, a day or a week." },
];

export default function SpotlightCardDemo() {
  return (
    <div className="grid w-full max-w-md gap-3 sm:grid-cols-2">
      {features.map((feature) => (
        <SpotlightCard key={feature.title}>
          <div className="p-5">
            <span className="mb-8 grid size-9 place-items-center rounded-xl border border-border text-muted-foreground [&_svg]:size-4">{feature.icon}</span>
            <p className="font-medium">{feature.title}</p>
            <p className="mt-0.5 text-[13px] text-pretty text-muted-foreground">{feature.text}</p>
          </div>
        </SpotlightCard>
      ))}
    </div>
  );
}
