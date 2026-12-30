"use client";

import { FinanceDashboard } from "@/components/blocks/finance-dashboard";
import { toast, Toaster } from "@/components/ui/toast";

export default function FinanceDashboardDemo() {
  return (
    <>
      <FinanceDashboard
        onTransfer={() => toast({ title: "Transfer started", description: "Your app opens its transfer form here." })}
        onAddAccount={() => toast({ title: "Connect a bank", description: "Your app opens its bank connection here." })}
      />
      <Toaster />
    </>
  );
}
