"use client";
import { type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, Tab, TabsList, TabsPanel } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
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
    <Card
      data-slot="prompt-history"
      className={cn("w-full max-w-md p-(--pad) text-sm wrap-anywhere", className)}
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
            <p className="mb-4 leading-6 whitespace-pre-wrap">{v.text}</p>
            <div className="flex min-h-11 items-center justify-between border-t pt-4 text-[13px] text-muted-foreground">
              {v.date}
              {current === v.id ? (
                <Badge tone="success" dot>Current</Badge>
              ) : (
                <Button size="sm" variant="outline" onClick={() => onRestore(v.id)}>
                  Restore
                </Button>
              )}
            </div>
          </TabsPanel>
        ))}
      </Tabs>
    </Card>
  );
}
