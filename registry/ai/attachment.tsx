"use client";
import { type ComponentProps } from "react";
import { FileTextIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type AttachmentProps = Omit<ComponentProps<"div">, keyof AttachmentData> & AttachmentData;
type AttachmentData = { name: string; detail?: string; href?: string; onRemove?: () => void };
export function Attachment({ name, detail, href, onRemove, className, ...props }: AttachmentProps) {
  return (
    <div
      data-slot="attachment"
      className={cn(
        "flex w-fit max-w-full items-center gap-2.5 rounded-xl border bg-card px-4 py-3 shadow-xs",
        className,
      )}
      {...props}
    >
      <FileTextIcon className="size-5 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] font-medium">
          {href ? (
            <a href={href} download={name} className="hover:underline">
              {name}
            </a>
          ) : (
            name
          )}
        </div>
        <div className="text-xs text-muted-foreground">{detail}</div>
      </div>
      {onRemove && (
        <Button size="icon-sm" variant="ghost" aria-label={"Remove " + name} onClick={onRemove}>
          <XIcon />
        </Button>
      )}
    </div>
  );
}
