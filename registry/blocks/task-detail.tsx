"use client";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { InlineEdit } from "@/components/ui/inline-edit";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export type TaskDetailProps = Omit<
  ComponentProps<"section">,
  "heading" | "owners" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  owners?: string[];
  value?: { title: string; owner: string; notes: string; done: boolean };
  defaultValue?: { title: string; owner: string; notes: string; done: boolean };
  onValueChange?: (next: { title: string; owner: string; notes: string; done: boolean }) => void;
};
export function TaskDetail({
  heading = "Task details",
  owners = ["Lea Ford", "Sana Bell", "Mio Reed"],
  value,
  defaultValue = {
    title: "Check cover registration",
    owner: owners[0] ?? "",
    notes: "Compare the crop marks on both sides of the proof before binding.",
    done: false,
  },
  onValueChange,
  className,
  ...rest
}: TaskDetailProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  return (
    <section
      data-slot="task-detail"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <Card className="mt-7 grid gap-6 p-6">
        <InlineEdit
          className="text-xl font-medium"
          aria-label="Task title"
          value={current.title}
          onSave={(title) => change({ ...current, title })}
        />
        <Field label="Assigned to">
          <Select
            options={owners.map((label) => ({ value: label, label }))}
            value={current.owner}
            onValueChange={(owner) => owner && change({ ...current, owner })}
          />
        </Field>
        <Field label="Notes">
          <Textarea value={current.notes} onChange={(e) => change({ ...current, notes: e.target.value })} />
        </Field>
        <Checkbox checked={current.done} onCheckedChange={(done) => change({ ...current, done })}>
          Mark complete
        </Checkbox>
      </Card>
    </section>
  );
}
