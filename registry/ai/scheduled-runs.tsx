"use client";
import { type ComponentProps } from "react";
import { CalendarClockIcon } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type ScheduledRunsProps = Omit<ComponentProps<"div">, keyof ScheduledRunsData> & ScheduledRunsData;
type ScheduledRunsData = {
  jobs: { id: string; name: string; schedule: string }[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (ids: string[]) => void;
};
export function ScheduledRuns({
  jobs,
  value,
  defaultValue = [],
  onValueChange,
  className,
  ...props
}: ScheduledRunsProps) {
  const [enabled, set] = useAgentValue(value, defaultValue, onValueChange);
  return (
    <div
      data-slot="scheduled-runs"
      className={cn("w-full max-w-sm min-w-0 text-sm wrap-anywhere", className)}
      {...props}
    >
      {jobs.map((j) => (
        <label key={j.id} className="flex items-center gap-3 border-b py-3 last:border-0">
          <CalendarClockIcon className="size-4 text-muted-foreground" />
          <span className="grow">
            {j.name}
            <span className="mt-0.5 block text-xs text-muted-foreground">{j.schedule}</span>
          </span>
          <Switch
            checked={enabled.includes(j.id)}
            onCheckedChange={(v) => set(v ? [...enabled, j.id] : enabled.filter((id) => id !== j.id))}
          />
        </label>
      ))}
    </div>
  );
}
