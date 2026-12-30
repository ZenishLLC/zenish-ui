"use client";

import { Button } from "@/components/ui/button";
import { toast, Toaster } from "@/components/ui/toast";

export default function ToastDemo() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button
        variant="outline"
        onClick={() => toast({ title: "Invoice archived", action: { label: "Undo", onClick: () => toast({ title: "Invoice restored", tone: "success" }) } })}
      >
        Archive
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.promise(new Promise((resolve) => setTimeout(resolve, 1800)), {
            loading: "Exporting 1,204 rows",
            success: "Export ready",
            error: "Export failed. Try again.",
          })
        }
      >
        Export
      </Button>
      <Button
        variant="outline"
        onClick={() => toast({ tone: "error", title: "Card declined", description: "Ask the customer for another card." })}
      >
        Charge card
      </Button>
      <Toaster />
    </div>
  );
}
