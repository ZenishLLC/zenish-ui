"use client";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { List, ListItem } from "@/components/ui/list-item";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { KeyIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";

export type ApiKeysProps = Omit<
  ComponentProps<"section">,
  "heading" | "onCreate" | "onRevoke" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  onCreate?: (label: string) => Promise<{ id: string; secret: string }>;
  onRevoke?: (id: string) => Promise<void>;
  value?: { id: string; label: string }[];
  defaultValue?: { id: string; label: string }[];
  onValueChange?: (next: { id: string; label: string }[]) => void;
};
export function ApiKeys({
  heading = "API keys",
  onCreate,
  onRevoke,
  value,
  defaultValue = [{ id: "build", label: "Studio automation" }],
  onValueChange,
  className,
  ...rest
}: ApiKeysProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [secret, setSecret] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <section
      data-slot="api-keys"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <p className="mt-3 text-muted-foreground">
        Keep keys on your server. Copy a new key before closing its preview.
      </p>
      <form
        className="my-6 flex flex-wrap items-end gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          setError("");
          const form = e.currentTarget;
          const label = String(new FormData(form).get("label")).trim();
          if (!label || current.some((k) => k.label === label)) {
            setError("Enter a unique key name.");
            return;
          }
          setBusy(true);
          try {
            const key = onCreate ? await onCreate(label) : { id: label, secret: "demo_only_" + label };
            setSecret(key.secret);
            change([...current, { label, id: key.id }]);
            form.reset();
          } catch {
            setError("Key creation failed. Try again.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <Field className="min-w-40 flex-1" label="Key name">
          <Input name="label" autoComplete="off" placeholder="Prepress server" />
        </Field>
        <Button loading={busy} type="submit">
          Create key
        </Button>
      </form>
      {error && (
        <p role="alert" className="mb-4 text-destructive">
          {error}
        </p>
      )}
      {secret && (
        <div className="mb-5 flex items-center gap-2 rounded-xl bg-tray p-4">
          <code className="min-w-0 flex-1">{secret}</code>
          <CopyButton value={secret} aria-label="Copy secret" />
          <Button variant="outline" onClick={() => setSecret("")}>
            Hide
          </Button>
        </div>
      )}
      {current.length ? (
        <List>
          {current.map((k) => (
            <ListItem
              key={k.id}
              media={<KeyIcon />}
              title={k.label}
              trailing={
                <AlertDialog
                  title={"Revoke " + k.label + "?"}
                  description="Apps using this key will lose access."
                  confirmLabel="Revoke key"
                  trigger={
                    <Button variant="outline" disabled={busy}>
                      Revoke
                    </Button>
                  }
                  onConfirm={async () => {
                    try {
                      await onRevoke?.(k.id);
                      change(current.filter((x) => x.id !== k.id));
                      setSecret("");
                    } catch {
                      setError("Revocation failed. Try again.");
                    }
                  }}
                />
              }
            />
          ))}
        </List>
      ) : (
        <p>No active keys.</p>
      )}
    </section>
  );
}
