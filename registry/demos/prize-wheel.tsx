"use client";

import { useRef } from "react";
import { PrizeWheel } from "@/components/ui/prize-wheel";

const prizes = ["Free coffee", "10% off", "Sticker", "Tote bag", "Try again", "Free mug"].map((label) => ({ id: label, label }));

export default function PrizeWheelDemo() {
  const turn = useRef(0);
  // A real app asks its server. This one goes around in a fixed order.
  return <PrizeWheel className="max-w-56" prizes={prizes} onSpin={() => prizes[(turn.current++ * 5 + 3) % prizes.length]!.id} />;
}
