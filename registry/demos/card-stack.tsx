"use client";

import { CardStack } from "@/components/ui/card-stack";

const passes = [
  { id: "ferry", label: "Ferry pass", detail: "Saturday, 9:25", code: "GAL-204", hue: "--chart-1" },
  { id: "museum", label: "Museum card", detail: "Valid until June", code: "MU-8812", hue: "--chart-5" },
  { id: "library", label: "Library card", detail: "3 books due Friday", code: "LB-0419", hue: "--chart-2" },
];

export default function CardStackDemo() {
  return (
    <CardStack
      items={passes.map((pass) => ({
        id: pass.id,
        content: (
          <span className="flex size-full flex-col justify-between p-4 text-white" style={{ background: `linear-gradient(150deg, color-mix(in oklab, var(${pass.hue}) 78%, black), color-mix(in oklab, var(${pass.hue}) 52%, black))` }}>
            <span className="flex justify-between font-medium">
              {pass.label} <span className="font-mono text-xs/5 font-normal">{pass.code}</span>
            </span>
            <span className="text-[13px]">{pass.detail}</span>
          </span>
        ),
      }))}
    />
  );
}
