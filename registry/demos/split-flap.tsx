"use client";

import { useEffect, useState } from "react";
import { SplitFlap } from "@/components/ui/split-flap";

const boards = [
  ["09:25 GALIANO", "GATE 2"],
  ["10:10 MAYNE", "BOARDING"],
  ["11:45 SATURNA", "ON TIME"],
];

export default function SplitFlapDemo() {
  const [at, setAt] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setAt((i) => (i + 1) % boards.length), 4200);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="flex flex-col items-start gap-1.5 rounded-2xl bg-[oklch(0.15_0.004_264)] p-4 shadow-lg">
      <SplitFlap length={13} className="text-xl">{boards[at]![0]!}</SplitFlap>
      <SplitFlap length={8} className="text-xl">{boards[at]![1]!}</SplitFlap>
    </div>
  );
}
