"use client";
import { Card } from "@/components/ui/card";
import { ResponseFeedback } from "@/components/ai/response-feedback";
export default function ResponseFeedbackDemo() {
  return (
    <Card className="w-full max-w-md gap-4 p-(--pad) text-sm">
      <h3 className="font-medium">How do I share a saved search?</h3>
      <p className="leading-6 text-pretty">Open the search, choose <strong className="font-medium">Share</strong>, then copy the link. Anyone on your team can open it with the same filters.</p>
      <div className="flex items-center justify-between border-t pt-3 text-[13px]">
        Was this useful?
        <ResponseFeedback />
      </div>
    </Card>
  );
}
