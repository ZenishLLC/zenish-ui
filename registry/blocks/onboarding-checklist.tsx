"use client";
import { Checkbox } from "@/components/ui/checkbox";
import { List } from "@/components/ui/list-item";
import { Progress } from "@/components/ui/progress";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export type OnboardingChecklistProps = Omit<
  ComponentProps<"section">,
  "heading" | "tasks" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  tasks?: string[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (next: string[]) => void;
};
export function OnboardingChecklist({
  heading = "Set up your print room",
  tasks = ["Name your studio", "Add a printer", "Upload a proof", "Invite a reviewer"],
  value,
  defaultValue = tasks.slice(0, 1),
  onValueChange,
  className,
  ...rest
}: OnboardingChecklistProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const count = tasks.filter((t) => current.includes(t)).length;
  return (
    <section
      data-slot="onboarding-checklist"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <Progress
        className="my-6"
        label="Setup"
        value={tasks.length ? (count / tasks.length) * 100 : 100}
        valueLabel={count + " of " + tasks.length}
      />
      <List>
        {tasks.map((t) => (
          <div key={t} className="p-4">
            <Checkbox
              checked={current.includes(t)}
              onCheckedChange={(v) => change(v ? [...current, t] : current.filter((x) => x !== t))}
            >
              {t}
            </Checkbox>
          </div>
        ))}
      </List>
      {count === tasks.length && (
        <p role="status" className="mt-4 text-success">
          Your workspace is ready.
        </p>
      )}
    </section>
  );
}
