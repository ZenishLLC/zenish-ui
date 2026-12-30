"use client";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { List } from "@/components/ui/list-item";
import { Switch } from "@/components/ui/switch";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { TrashIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";

export type WebhooksProps = Omit<
  ComponentProps<"section">,
  "heading" | "description" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  description?: string;
  value?: { url: string; enabled: boolean }[];
  defaultValue?: { url: string; enabled: boolean }[];
  onValueChange?: (next: { url: string; enabled: boolean }[]) => void;
};
export function Webhooks({
  heading = "Webhooks",
  description = "Notify these endpoints when a proof is approved.",
  value,
  defaultValue = [{ url: "https://studio.example.com/hooks", enabled: true }],
  onValueChange,
  className,
  ...rest
}: WebhooksProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [error, setError] = useState("");
  return (
    <section
      data-slot="webhooks"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <p className="mt-3 max-w-lg text-pretty leading-6 text-muted-foreground">{description}</p>
      <form
        className="my-6 flex flex-wrap items-end gap-3"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          try {
            const url = new URL(String(new FormData(form).get("url")));
            if (url.protocol !== "https:" || url.username || url.password) throw Error();
            if (current.some((x) => x.url === url.href)) {
              setError("This endpoint is already registered.");
              return;
            }
            change([...current, { url: url.href, enabled: true }]);
            setError("");
            form.reset();
          } catch {
            setError("Enter a complete HTTPS URL without credentials.");
          }
        }}
      >
        <Field label="Endpoint URL" className="min-w-48 flex-1" error={error}>
          <Input name="url" type="url" autoComplete="url" placeholder="https://example.com/events" />
        </Field>
        <Button type="submit">Add endpoint</Button>
      </form>
      {current.length ? (
        <List>
          {current.map((item) => (
            <div key={item.url} className="flex items-center gap-4 p-4">
              <code className="min-w-0 flex-1">{item.url}</code>
              <Switch
                aria-label={"Enable " + item.url}
                checked={item.enabled}
                onCheckedChange={(enabled) => change(current.map((x) => (x === item ? { ...x, enabled } : x)))}
              />
              <Button
                aria-label={"Remove " + item.url}
                size="icon"
                variant="ghost"
                onClick={() => change(current.filter((x) => x !== item))}
              >
                <TrashIcon />
              </Button>
            </div>
          ))}
        </List>
      ) : (
        <p>No endpoints yet.</p>
      )}
    </section>
  );
}
