"use client";

import { useState } from "react";
import { Rating } from "@/components/ui/rating";

const words = ["Tap a star", "Poor", "Fair", "Good", "Very good", "Excellent"];

export default function RatingDemo() {
  const [value, setValue] = useState(4);
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-col items-center gap-2">
        <p className="font-medium">How was your stay?</p>
        <Rating size="lg" value={value} onValueChange={setValue} aria-label="Your stay" />
        <p className="text-[13px] text-muted-foreground">{words[value]}</p>
      </div>
      <p className="flex items-center gap-2 text-[13px]">
        <Rating readOnly size="sm" value={4.6} aria-label="Average rating" />
        <span className="font-medium tabular-nums">4.6</span>
        <span className="text-muted-foreground">from 218 guests</span>
      </p>
    </div>
  );
}
