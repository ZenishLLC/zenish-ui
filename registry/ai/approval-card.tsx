"use client";
import { type ComponentProps, type ReactNode } from "react";
import { CircleHelpIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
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
    <div
      data-slot="approval-card"
      className={cn(
        "w-full max-w-sm min-w-0 rounded-2xl border bg-card p-4 text-sm shadow-sm wrap-anywhere",
        className,
      )}
      {...props}
    >
      <h3 className="flex items-center gap-2 font-medium">
        <CircleHelpIcon className="size-4 shrink-0 text-muted-foreground" />
        {action}
      </h3>
      <div className="my-3 text-[13px] leading-5 text-muted-foreground">{detail}</div>
      <div className="flex flex-wrap justify-end gap-2">
        <Button disabled={disabled} variant="outline" onClick={onReject}>
          {rejectLabel}
        </Button>
        <Button disabled={disabled} onClick={onApprove}>
          {approveLabel}
        </Button>
      </div>
    </div>
  );
}
