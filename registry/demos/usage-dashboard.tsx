"use client";

import { UsageDashboard } from "@/components/blocks/usage-dashboard";
import { toast, Toaster } from "@/components/ui/toast";

export default function UsageDashboardDemo() {
  return (
    <>
      <UsageDashboard
        onRaiseLimit={() => toast({ tone: "success", title: "Limit raised to $750" })}
      />
      <Toaster />
    </>
  );
}
