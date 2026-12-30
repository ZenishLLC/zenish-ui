"use client";
import { Field } from "@/components/ui/field";
import { List, ListItem } from "@/components/ui/list-item";
import { RadioGroup } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export type NotificationPreferencesProps = Omit<
  ComponentProps<"section">,
  "heading" | "topics" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  topics?: [string, string][];
  value?: { enabled: string[]; schedule: string };
  defaultValue?: { enabled: string[]; schedule: string };
  onValueChange?: (next: { enabled: string[]; schedule: string }) => void;
};
export function NotificationPreferences({
  heading = "Email notifications",
  topics = [
    ["Mentions", "Someone tags you in a comment."],
    ["Proof approvals", "A client signs off on a revision."],
    ["Delivery updates", "A print job leaves the bindery."],
  ],
  value,
  defaultValue = { enabled: topics.slice(0, 2).map(([t]) => t), schedule: "Daily digest" },
  onValueChange,
  className,
  ...rest
}: NotificationPreferencesProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  return (
    <section
      data-slot="notification-preferences"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <List className="my-7">
        {topics.map(([t, d]) => (
          <ListItem
            key={t}
            title={t}
            description={d}
            trailing={
              <Switch
                aria-label={t}
                checked={current.enabled.includes(t)}
                onCheckedChange={(v) =>
                  change({
                    ...current,
                    enabled: v ? [...current.enabled, t] : current.enabled.filter((x) => x !== t),
                  })
                }
              />
            }
          />
        ))}
      </List>
      <Field label="Delivery">
        <RadioGroup
          variant="cards"
          aria-label="Delivery"
          options={["Immediately", "Daily digest", "Weekly digest"].map((label) => ({ label, value: label }))}
          value={current.schedule}
          onValueChange={(schedule) => change({ ...current, schedule })}
        />
      </Field>
    </section>
  );
}
