"use client";

import { Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmPopover } from "@/components/ui/confirm-popover";

export default function ConfirmPopoverDemo() {
  return (
    <ConfirmPopover
      tone="destructive"
      title="Remove this address?"
      description="Past orders keep it on their receipts."
      confirmLabel="Remove"
      cancelLabel="Keep"
      onConfirm={() => new Promise((done) => setTimeout(done, 900))}
      trigger={
        <Button variant="outline">
          <Trash2Icon /> Remove address
        </Button>
      }
    />
  );
}
