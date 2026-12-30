"use client";
import { Card } from "@/components/ui/card";
import { ContextMeter } from "@/components/ai/context-meter";
export default function ContextMeterDemo() {
  return (
    <Card className="w-full max-w-md gap-4 p-(--pad) text-sm">
      <h3 className="font-medium">Checkout study</h3>
      <ContextMeter used={84280} limit={128000} />
      <dl className="grid grid-cols-[1fr_auto] gap-y-2 border-t pt-4 text-[13px] tabular-nums [&>dd]:text-end [&>dt]:text-muted-foreground">
        <dt>Interview transcripts</dt><dd>68,400</dd>
        <dt>Conversation</dt><dd>15,880</dd>
      </dl>
    </Card>
  );
}
