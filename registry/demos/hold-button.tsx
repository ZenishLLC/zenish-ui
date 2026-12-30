"use client";

import { TrashIcon } from "lucide-react";
import { HoldButton } from "@/components/ui/hold-button";

export default function HoldButtonDemo() {
  return (
    <HoldButton size="lg" doneLabel="Workspace deleted" onConfirm={() => {}}>
      <TrashIcon /> Hold to delete workspace
    </HoldButton>
  );
}
