"use client";
import { type ComponentProps } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type TaskListProps = Omit<ComponentProps<"div">, keyof TaskListData> & TaskListData;
type TaskListData = {
  tasks: { id: string; label: string }[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (ids: string[]) => void;
};
export function TaskList({ tasks, value, defaultValue = [], onValueChange, className, ...props }: TaskListProps) {
  const [done, set] = useAgentValue(value, defaultValue, onValueChange);
  return (
    <div data-slot="task-list" className={cn("grid w-full max-w-xs gap-3 wrap-anywhere", className)} {...props}>
      <div className="mb-1 flex justify-between text-[13px] font-medium">
        Tasks
        <span className="text-muted-foreground tabular-nums">
          {tasks.filter((t) => done.includes(t.id)).length} of {tasks.length}
        </span>
      </div>
      {tasks.map((t) => (
        <Checkbox
          key={t.id}
          checked={done.includes(t.id)}
          onCheckedChange={(v) => set(v ? [...done, t.id] : done.filter((id) => id !== t.id))}
        >
          <span className={done.includes(t.id) ? "text-muted-foreground line-through" : ""}>{t.label}</span>
        </Checkbox>
      ))}
    </div>
  );
}
