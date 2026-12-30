"use client";

import { DashboardOverview } from "@/components/blocks/dashboard-overview";
import { toast, Toaster } from "@/components/ui/toast";

export default function DashboardOverviewDemo() {
  return (
    <>
      <DashboardOverview
        onExport={() =>
          toast.promise(new Promise((done) => setTimeout(done, 1200)), {
            loading: "Exporting this week",
            success: "Export ready",
            error: "Export failed. Try again.",
          })
        }
      />
      <Toaster />
    </>
  );
}
