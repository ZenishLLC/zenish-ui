"use client";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { List, ListItem } from "@/components/ui/list-item";
import { RadioGroup } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Tab, Tabs, TabsList, TabsPanel } from "@/components/ui/tabs";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { type ComponentProps, useState } from "react";

export type SettingsPageProps = Omit<
  ComponentProps<"section">,
  "heading" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  value?: { name: string; reminders: boolean; theme: string };
  defaultValue?: { name: string; reminders: boolean; theme: string };
  onValueChange?: (next: { name: string; reminders: boolean; theme: string }) => void;
};
export function SettingsPage({
  heading = "Account settings",
  value,
  defaultValue = { name: "Lea Ford", reminders: true, theme: "System" },
  onValueChange,
  className,
  ...rest
}: SettingsPageProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [note, setNote] = useState("");
  return (
    <section
      data-slot="settings-page"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <Tabs className="mt-7" defaultValue="Profile">
        <TabsList aria-label="Settings" variant="underline">
          {["Profile", "Notifications", "Appearance"].map((t) => (
            <Tab key={t} value={t}>
              {t}
            </Tab>
          ))}
        </TabsList>
        <TabsPanel value="Profile">
          <form
            className="mt-6 grid max-w-md gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const name = String(data.get("name")).trim();
              if (!name) {
                setNote("Enter a display name.");
                return;
              }
              change({ ...current, name });
              setNote("Profile saved.");
            }}
          >
            <Avatar size="lg" name={current.name} />
            <Field label="Display name">
              <Input
                name="name"
                autoComplete="name"
                key={current.name}
                defaultValue={current.name}
                onChange={() => setNote("")}
              />
            </Field>
            <Button className="justify-self-start" type="submit">
              Save changes
            </Button>
            <p role="status">{note}</p>
          </form>
        </TabsPanel>
        <TabsPanel value="Notifications">
          <List>
            <ListItem
              title="Proof reminders"
              description="Email me when a proof is waiting."
              trailing={
                <Switch
                  aria-label="Proof reminders"
                  checked={current.reminders}
                  onCheckedChange={(reminders) => change({ ...current, reminders })}
                />
              }
            />
          </List>
        </TabsPanel>
        <TabsPanel value="Appearance">
          <RadioGroup
            aria-label="Theme"
            variant="cards"
            options={["System", "Light", "Dark"].map((label) => ({ value: label, label }))}
            value={current.theme}
            onValueChange={(theme) => change({ ...current, theme })}
          />
          <div
            className={cn(
              "mt-4 rounded-xl border bg-background p-5 text-foreground",
              current.theme === "Dark" && "dark",
              current.theme === "Light" && "bg-card dark:bg-primary dark:text-primary-foreground",
            )}
          >
            Theme preview · {current.theme}
          </div>
        </TabsPanel>
      </Tabs>
    </section>
  );
}
