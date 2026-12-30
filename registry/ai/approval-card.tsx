"use client";
import { type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type ApprovalCardProps = Omit<ComponentProps<"div">, keyof ApprovalCardData> & ApprovalCardData;
type ApprovalCardData = {
  action: string;
  detail: ReactNode;
  onApprove: () => void;
  onReject: () => void;
  approveLabel?: string;
  rejectLabel?: string;
  disabled?: boolean;
};
export function ApprovalCard({
  action,
  detail,
  onApprove,
  onReject,
  approveLabel = "Approve",
  rejectLabel = "Reject",
  disabled,
  className,
  ...props
}: ApprovalCardProps) {
  return (
    <Card
      data-slot="approval-card"
      className={cn(
        "w-full max-w-md min-w-0 p-(--pad) text-sm wrap-anywhere",
        className,
      )}
      {...props}
    >
      <h3 className="flex items-center gap-2 font-medium">
        {action}
      </h3>
      <div className="mt-1.5 mb-5 text-pretty text-[13px] leading-5 text-muted-foreground">{detail}</div>
      <div className="flex flex-wrap justify-end gap-2">
        <Button disabled={disabled} variant="outline" onClick={onReject}>
          {rejectLabel}
        </Button>
        <Button disabled={disabled} onClick={onApprove}>
          {approveLabel}
        </Button>
      </div>
    </Card>
  );
}
