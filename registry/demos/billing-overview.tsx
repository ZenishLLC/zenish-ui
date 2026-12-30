"use client";

import { BillingOverview } from "@/components/blocks/billing-overview";

const later = () => new Promise<void>((done) => setTimeout(done, 700));

export default function BillingOverviewDemo() {
  return <BillingOverview onPlanChange={later} />;
}
