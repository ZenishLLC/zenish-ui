"use client";
import { type ComponentProps } from "react";
import { PauseIcon, PlayIcon, SquareIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export type RunControlsProps = Omit<ComponentProps<"div">, keyof RunControlsData> & RunControlsData;
type RunControlsData = {
  paused: boolean;
  elapsed: string;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
};
export function RunControls({ paused, elapsed, onPause, onResume, onStop, className, ...props }: RunControlsProps) {
  return (
    <div
      data-slot="run-controls"
      className={cn("inline-flex flex-wrap items-center gap-1 rounded-xl border bg-card p-1 shadow-sm", className)}
      {...props}
    >
      <span className="flex items-center gap-2 px-2 text-xs tabular-nums">
        {paused ? <PauseIcon className="size-3" /> : <Spinner />}
        {elapsed}
      </span>
      <Button size="sm" variant="ghost" onClick={paused ? onResume : onPause}>
        {paused ? <PlayIcon /> : <PauseIcon />}
        {paused ? "Resume" : "Pause"}
      </Button>
      <Button variant="secondary" size="sm" onClick={onStop}>
        <SquareIcon className="fill-current" />
        Stop
      </Button>
    </div>
  );
}
