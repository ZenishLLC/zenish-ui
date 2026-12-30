"use client";

import { PartyPopperIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { confetti } from "@/components/ui/confetti";

export default function ConfettiDemo() {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <p className="font-medium">You sent your 1,000th invoice</p>
      <Button onClick={(event) => confetti({ from: event.currentTarget })}>
        <PartyPopperIcon /> Celebrate
      </Button>
    </div>
  );
}
