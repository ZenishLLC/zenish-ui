"use client";

import { PauseIcon, PhoneOffIcon, PlayIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { LiveIsland } from "@/components/ui/live-island";
import { SegmentedControl } from "@/components/ui/segmented-control";

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export default function LiveIslandDemo() {
  const [activity, setActivity] = useState<"call" | "timer">("call");
  const [open, setOpen] = useState(false);
  const [running, setRunning] = useState(true);
  const [seconds, setSeconds] = useState(252);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);
  return (
    <div className="flex h-60 flex-col items-center justify-between">
      <LiveIsland
        aria-label="Ongoing activity"
        activity={activity}
        open={open}
        onOpenChange={setOpen}
        compact={
          activity === "call" ? (
            <><Avatar name="Priya Raman" size="xs" /> Priya <span className="text-success tabular-nums">{clock(seconds)}</span></>
          ) : (
            <>Bread in the oven <span className="text-warning tabular-nums">{clock(Math.max(0, 1800 - seconds))}</span></>
          )
        }
      >
        <div className="flex w-68 items-center gap-3">
          {activity === "call" ? <Avatar name="Priya Raman" size="lg" /> : null}
          <button type="button" onClick={() => setOpen(false)} aria-expanded aria-description="Makes this smaller" className="min-w-0 flex-1 cursor-default rounded-md text-start outline-none focus-visible:outline-2 focus-visible:outline-ring">
            <span className="block font-medium">{activity === "call" ? "Priya Raman" : "Bread in the oven"}</span>
            <span className="block text-[13px] text-muted-foreground tabular-nums">{activity === "call" ? clock(seconds) : `${clock(Math.max(0, 1800 - seconds))} left`}</span>
          </button>
          {activity === "call" ? (
            <Button variant="destructive" size="icon-lg" shape="pill" aria-label="End call" onClick={() => setOpen(false)}><PhoneOffIcon /></Button>
          ) : (
            <Button variant="secondary" size="icon-lg" shape="pill" aria-label={running ? "Pause" : "Resume"} onClick={() => setRunning(!running)}>{running ? <PauseIcon /> : <PlayIcon />}</Button>
          )}
        </div>
      </LiveIsland>
      <SegmentedControl aria-label="Activity" value={activity} onValueChange={setActivity} options={[{ value: "call", label: "Call" }, { value: "timer", label: "Timer" }]} />
    </div>
  );
}
