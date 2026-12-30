"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TextMorph } from "@/components/ui/text-morph";

const states = ["Subscribe", "Subscribing", "Subscribed"];

export default function TextMorphDemo() {
  const [at, setAt] = useState(0);
  return (
    <Button size="lg" onClick={() => setAt((at + 1) % states.length)}>
      <TextMorph>{states[at]!}</TextMorph>
    </Button>
  );
}
