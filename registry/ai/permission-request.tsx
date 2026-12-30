"use client";
import { type ComponentProps, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { ApprovalCard } from "@/components/ai/approval-card";
import { cn } from "@/lib/utils";

export type PermissionRequestProps = Omit<ComponentProps<"div">, keyof PermissionRequestData> & PermissionRequestData;
type PermissionRequestData = {
  tool: string;
  scope: string;
  onDecision: (decision: "once" | "session" | "deny") => void;
};
export function PermissionRequest({ tool, scope, onDecision, className, ...props }: PermissionRequestProps) {
  const [remembered, set] = useState<{ tool: string; scope: string } | null>(null);
  const remember = remembered?.tool === tool && remembered.scope === scope;
  return (
    <div data-slot="permission-request" className={cn("w-full max-w-md", className)} {...props}>
      <ApprovalCard
        action={"Allow " + tool + "?"}
        detail={
          <>
            <code className="mb-4 block border-b pb-4">{scope}</code>
            <Checkbox checked={remember} onCheckedChange={(v) => set(v ? { tool, scope } : null)}>
              Remember for this session
            </Checkbox>
          </>
        }
        approveLabel={remember ? "Allow for session" : "Allow once"}
        rejectLabel="Deny"
        onApprove={() => onDecision(remember ? "session" : "once")}
        onReject={() => onDecision("deny")}
      />
    </div>
  );
}
