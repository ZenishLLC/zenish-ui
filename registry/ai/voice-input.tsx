"use client";
import { type ComponentProps } from "react";
import { XIcon, CheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type VoiceInputProps = Omit<ComponentProps<"div">, keyof VoiceInputData> & VoiceInputData;
type VoiceInputData = { levels: number[]; elapsed: string; onCancel: () => void; onFinish: () => void };
export function VoiceInput({ levels, elapsed, onCancel, onFinish, className, ...props }: VoiceInputProps) {
  return (
    <div
      data-slot="voice-input"
      className={cn("flex w-full max-w-md items-center gap-3 rounded-full border bg-card p-2 shadow-xs", className)}
      {...props}
    >
      <Button size="icon" variant="ghost" shape="pill" aria-label="Cancel recording" onClick={onCancel}>
        <XIcon />
      </Button>
      <div aria-hidden className="flex h-9 min-w-0 grow items-center gap-0.5 overflow-hidden">
        {levels.slice(-48).map((v, i) => (
          <span
            key={i}
            className="min-h-0.5 min-w-px flex-1 rounded-full bg-foreground/75 transition-[height] duration-100"
            style={{ height: Math.max(0, Math.min(1, v)) * 100 + "%" }}
          />
        ))}
      </div>
      <span className="text-[13px] text-muted-foreground tabular-nums">{elapsed}</span>
      <Button size="icon" shape="pill" aria-label="Finish recording" onClick={onFinish}>
        <CheckIcon />
      </Button>
    </div>
  );
}
