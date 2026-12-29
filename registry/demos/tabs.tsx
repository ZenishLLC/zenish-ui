"use client";

import { Tab, Tabs, TabsList, TabsPanel } from "@/components/ui/tabs";

const plans = [
  { value: "overview", label: "Overview", text: "1,284 requests in the last hour." },
  { value: "logs", label: "Logs", text: "No errors since 09:41." },
  { value: "settings", label: "Settings", text: "Region: Frankfurt. Memory: 512 MB." },
];

export default function TabsDemo() {
  return (
    <div className="flex flex-col gap-7">
      {(["segmented", "underline"] as const).map((variant) => (
        <Tabs key={variant} defaultValue="overview">
          <TabsList variant={variant}>
            {plans.map((plan) => (
              <Tab key={plan.value} value={plan.value}>
                {plan.label}
              </Tab>
            ))}
          </TabsList>
          {plans.map((plan) => (
            <TabsPanel key={plan.value} value={plan.value} className="text-[13px] text-muted-foreground">
              {plan.text}
            </TabsPanel>
          ))}
        </Tabs>
      ))}
    </div>
  );
}
