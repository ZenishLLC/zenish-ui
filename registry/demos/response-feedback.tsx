"use client";
import { ResponseFeedback } from "@/components/ai/response-feedback";
export default function ResponseFeedbackDemo() {
  return (
    <div className="flex items-center gap-3 text-[13px]">
      Was this useful?
      <ResponseFeedback />
    </div>
  );
}
