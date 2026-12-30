"use client";

import { InboxIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function EmptyStateDemo() {
  return (
    <EmptyState
      icon={<InboxIcon />}
      title="No invoices yet"
      description="Send your first one and it will show up here with its payment status."
      action={
        <>
          <Button size="sm">Create invoice</Button>
          <Button size="sm" variant="ghost">
            Import from CSV
          </Button>
        </>
      }
    />
  );
}
