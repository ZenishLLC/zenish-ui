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
  showElapsed?: boolean;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
};
export function RunControls({ paused, elapsed, showElapsed = true, onPause, onResume, onStop, className, ...props }: RunControlsProps) {
  return (
    <div
      data-slot="run-controls"
      className={cn("inline-flex flex-wrap items-center gap-2", className)}
      {...props}
    >
      {showElapsed && (
        <span className="flex items-center gap-2 pe-2 text-[13px] tabular-nums">
          {paused ? <PauseIcon className="size-3" /> : <Spinner />}
          {elapsed}
        </span>
      )}
      <Button size="sm" variant="outline" onClick={paused ? onResume : onPause}>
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
