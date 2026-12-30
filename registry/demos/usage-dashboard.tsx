"use client";

import { useState } from "react";
import { UsageDashboard } from "@/components/blocks/usage-dashboard";
import { toast, Toaster } from "@/components/ui/toast";

export default function UsageDashboardDemo() {
  const [limit, setLimit] = useState(500);
  return (
    <>
      <UsageDashboard
        limit={limit}
        onRaiseLimit={() => {
          setLimit(limit + 250);
          toast({ tone: "success", title: "Limit raised to $" + (limit + 250) });
        }}
      />
      <Toaster />
    </>
  );
}
