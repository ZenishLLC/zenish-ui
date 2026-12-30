"use client";
import { Card } from "@/components/ui/card";
import { Tab, Tabs, TabsList, TabsPanel } from "@/components/ui/tabs";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { BookIcon } from "lucide-react";
import { type ComponentProps } from "react";

export type FeatureTabsProps = Omit<
  ComponentProps<"section">,
  "heading" | "steps" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  steps?: [string, string, string, string][];
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};
export function FeatureTabs({
  heading = "Follow one edition",
  steps = [
    [
      "Brief",
      "Set the specifications",
      "Choose stock, binding and trim size. Attach the working files for your printer.",
      "A5 · 96 pages · sewn",
    ],
    [
      "Proof",
      "Check the printed sheet",
      "Mark corrections directly on the proof and request a fresh copy.",
      "Page 14 · widen gutter",
    ],
    [
      "Print",
      "Release the edition",
      "Approve the last revision and confirm how many copies to bind.",
      "500 copies · 20 cartons",
    ],
  ],
  value,
  defaultValue = steps[0]?.[0] ?? "",
  onValueChange,
  className,
  ...rest
}: FeatureTabsProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  return (
    <section
      data-slot="feature-tabs"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-5xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <Tabs className="mt-7" value={current} onValueChange={(v) => change(String(v))}>
        <TabsList aria-label="Production stage">
          {steps.map(([id]) => (
            <Tab key={id} value={id}>
              {id}
            </Tab>
          ))}
        </TabsList>
        {steps.map(([id, title, copy, example]) => (
          <TabsPanel key={id} value={id}>
            <div className="mt-6 grid items-center gap-8 rounded-3xl bg-tray p-6 sm:grid-cols-2 sm:p-12">
              <div>
                <h3 className="text-2xl font-medium">{title}</h3>
                <p className="mt-3 leading-6 text-muted-foreground">{copy}</p>
              </div>
              <Card className="p-6">
                <BookIcon className="mb-10" />
                {example}
              </Card>
            </div>
          </TabsPanel>
        ))}
      </Tabs>
    </section>
  );
}
