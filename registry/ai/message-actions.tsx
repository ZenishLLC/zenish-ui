"use client";
import { type ComponentProps, type ReactNode, useState, useEffect } from "react";
import { CheckIcon, CopyIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type MessageActionsProps = Omit<ComponentProps<"div">, keyof MessageActionsData> & MessageActionsData;
type MessageActionsData = {
  text: string;
  actions?: { label: string; icon: ReactNode; run: () => void }[];
  children?: ReactNode;
};
export function MessageActions({ text, actions = [], children, className, ...props }: MessageActionsProps) {
  const [status, set] = useState("Copy");
  useEffect(() => {
    if (status === "Copy") return;
    const id = setTimeout(() => set("Copy"), 2000);
    return () => clearTimeout(id);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      set("Copied");
    } catch {
      set("Copy failed");
    }
  }
  return (
    <div data-slot="message-actions" className={cn("-ms-1.5 inline-flex items-center gap-0.5 text-muted-foreground", className)} {...props}>
      {[{ label: status, icon: status === "Copied" ? <CheckIcon /> : <CopyIcon />, run: copy }, ...actions].map(
        (a, i) => (
          <Tooltip key={i === 0 ? "copy" : a.label} content={a.label}>
            <Button size="icon-sm" variant="ghost" aria-label={a.label} onClick={a.run}>
              {a.icon}
            </Button>
          </Tooltip>
        ),
      )}
      {children}
      <span role="status" className="sr-only">
        {status === "Copy" ? "" : status}
      </span>
    </div>
  );
}
