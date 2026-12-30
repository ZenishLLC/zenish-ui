"use client";
import { type ComponentProps } from "react";
import { ApprovalCard } from "@/components/ai/approval-card";
import { cn } from "@/lib/utils";

export type HandoffRequestProps = Omit<ComponentProps<"div">, keyof HandoffRequestData> & HandoffRequestData;
type HandoffRequestData = { agent: string; reason: string; onTakeOver: () => void; onDecline: () => void };
export function HandoffRequest({ agent, reason, onTakeOver, onDecline, className, ...props }: HandoffRequestProps) {
  return (
    <div
      data-slot="handoff-request"
      className={cn("w-full max-w-md min-w-0 text-sm wrap-anywhere", className)}
      {...props}
    >
      <ApprovalCard
        action={agent + " needs your help"}
        detail={reason}
        approveLabel="Take over"
        rejectLabel="Decline"
        onApprove={onTakeOver}
        onReject={onDecline}
      />
    </div>
  );
}
