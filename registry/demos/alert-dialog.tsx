"use client";

import { TrashIcon } from "lucide-react";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export default function AlertDialogDemo() {
  return (
    <AlertDialog
      tone="destructive"
      trigger={
        <Button variant="destructive-soft">
          <TrashIcon /> Delete project
        </Button>
      }
      title="Delete billing-api?"
      description="This removes 14 deployments and their logs. You cannot undo it."
      confirmLabel="Delete project"
      cancelLabel="Keep it"
      onConfirm={() => new Promise((resolve) => setTimeout(resolve, 1200))}
    />
  );
}
