"use client";
import { type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, Tab, TabsList, TabsPanel } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export type PromptHistoryProps = Omit<ComponentProps<"div">, keyof PromptHistoryData> & PromptHistoryData;
type PromptHistoryData = {
  versions: { id: string; text: string; date: string }[];
  current: string;
  onRestore: (id: string) => void;
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
};
export function PromptHistory({
  versions,
  current,
  onRestore,
  value,
  defaultValue = current,
  onValueChange,
  className,
  ...props
}: PromptHistoryProps) {
  return (
    <div
      data-slot="prompt-history"
      className={cn("w-full max-w-sm min-w-0 text-sm wrap-anywhere", className)}
      {...props}
    >
      <Tabs value={value} defaultValue={defaultValue} onValueChange={(id) => onValueChange?.(String(id))}>
        <TabsList aria-label="Prompt versions">
          {versions.map((v) => (
            <Tab key={v.id} value={v.id}>
              {v.id}
            </Tab>
          ))}
        </TabsList>
        {versions.map((v) => (
          <TabsPanel key={v.id} value={v.id}>
            <p className="mb-3 rounded-xl border bg-card p-3 leading-6 whitespace-pre-wrap">{v.text}</p>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              {v.date}
              {current === v.id ? (
                <Badge>Current</Badge>
              ) : (
                <Button size="sm" variant="outline" onClick={() => onRestore(v.id)}>
                  Restore
                </Button>
              )}
            </div>
          </TabsPanel>
        ))}
      </Tabs>
    </div>
  );
}
