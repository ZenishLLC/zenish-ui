"use client";
import { type ComponentProps } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { useAgentValue } from "@/hooks/use-agent-value";
import { Card } from "@/components/ui/card";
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
    <Card data-slot="task-list" className={cn("w-full max-w-md divide-y text-sm wrap-anywhere [&>label]:w-full [&>label]:px-(--pad) [&>label]:py-3.5", className)} {...props}>
      <div className="flex justify-between px-(--pad) py-4 font-medium">
        Tasks
        <span className="text-[13px] font-normal text-muted-foreground tabular-nums">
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
    </Card>
  );
}
