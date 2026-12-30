"use client";

import { PlusIcon, SearchIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Input, InputGroup } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type ApiKeyItem = {
  id: string;
  label: string;
  prefix?: string;
  env?: "Live" | "Test";
  scopes?: string[];
  lastUsed?: string;
  requests24h?: number;
  expires?: string;
  expiringSoon?: boolean;
};

export type ApiKeysProps = Omit<ComponentProps<"section">, "value" | "defaultValue"> & {
  heading?: string;
  /** Your product, named in the line under the title. */
  workspace?: string;
  /** Creates the key on your server. Without it, people cannot create keys here. */
  onCreate?: (key: { label: string; env: "Live" | "Test"; scopes: string[]; expires: string }) => Promise<{ id: string; secret: string; expires?: string }>;
  /** Replaces the secret on your server. Without it, there is no Rotate button. */
  onRotate?: (id: string) => Promise<{ secret: string; expires?: string }>;
  /** Turns the key off on your server. Without it, there is no Revoke button. */
  onRevoke?: (id: string) => Promise<void>;
  value?: ApiKeyItem[];
  defaultValue?: ApiKeyItem[];
  onValueChange?: (next: ApiKeyItem[]) => void;
};

const allScopes: Record<string, string> = {
  "events:read": "Read events",
  "events:write": "Send events",
  "billing:read": "Read billing",
  "webhooks:manage": "Manage webhooks",
};
const columns = "lg:grid-cols-[minmax(0,1fr)_10rem_6.5rem_7rem_7rem_8.5rem]";

const defaultKeys: ApiKeyItem[] = [
  { id: "k-prod", label: "Production server", prefix: "ksl_live_9a4f", env: "Live", scopes: ["events:write", "events:read"], lastUsed: "2 min ago", requests24h: 148200, expires: "Nov 12, 2027" },
  { id: "k-billing", label: "Ledger nightly sync", prefix: "ksl_live_3c8e", env: "Live", scopes: ["billing:read"], lastUsed: "3 hours ago", requests24h: 4120, expires: "Jun 2, 2027", expiringSoon: true },
  { id: "k-hooks", label: "Webhook sender", prefix: "ksl_live_7b12", env: "Live", scopes: ["webhooks:manage", "events:read"], lastUsed: "14 min ago", requests24h: 29450, expires: "Never" },
  { id: "k-ci", label: "Automated tests", prefix: "ksl_test_4d90", env: "Test", scopes: ["events:read", "events:write"], lastUsed: "42 min ago", requests24h: 8910, expires: "Sep 1, 2027" },
  { id: "k-stage", label: "Staging server", prefix: "ksl_test_8e21", env: "Test", scopes: ["events:read", "billing:read"], lastUsed: "Yesterday", requests24h: 1340, expires: "Aug 15, 2027" },
  { id: "k-cli", label: "Maya’s laptop", prefix: "ksl_test_1f09", env: "Test", scopes: ["events:read"], lastUsed: "5 days ago", requests24h: 64, expires: "May 29, 2027", expiringSoon: true },
];

export function ApiKeys({
  heading = "API keys",
  workspace = "Kestrel",
  onCreate,
  onRotate,
  onRevoke,
  value,
  defaultValue = defaultKeys,
  onValueChange,
  className,
  ...rest
}: ApiKeysProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [envFilter, setEnvFilter] = useState<"all" | "Live" | "Test">("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [draftLabel, setDraftLabel] = useState("");
  const [draftEnv, setDraftEnv] = useState<"Live" | "Test">("Live");
  const [draftExpiry, setDraftExpiry] = useState("90d");
  const [draftScopes, setDraftScopes] = useState<string[]>(["events:read", "events:write"]);
  const [secret, setSecret] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [rotating, setRotating] = useState("");
  const [failure, setFailure] = useState("");
  const [notice, setNotice] = useState("");

  const search = query.trim().toLowerCase();
  const visible = current.filter((key) => {
    if (envFilter !== "all" && (key.env ?? "Live") !== envFilter) return false;
    return `${key.label} ${key.prefix ?? ""} ${(key.scopes ?? []).map((scope) => `${scope} ${allScopes[scope] ?? ""}`).join(" ")}`.toLowerCase().includes(search);
  });

  async function handleCreate() {
    if (busy || !onCreate) return;
    const label = draftLabel.trim();
    if (!label) {
      setError("Enter a name, such as the app that will use it.");
      return;
    }
    if (current.some((k) => k.label.toLowerCase() === label.toLowerCase())) {
      setError("There is already a key with that name.");
      return;
    }
    if (!draftScopes.length) {
      setError("Choose at least one thing the key can do.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const created = await onCreate({ label, env: draftEnv, scopes: draftScopes, expires: draftExpiry });
      change([
        {
          id: created.id,
          label,
          prefix: created.secret.slice(0, 13),
          env: draftEnv,
          scopes: draftScopes,
          lastUsed: "Never",
          requests24h: 0,
          expires: created.expires ?? (draftExpiry === "never" ? "Never" : `in ${parseInt(draftExpiry)} days`),
        },
        ...current,
      ]);
      setSecret(created.secret);
      setDraftLabel("");
      setOpen(false);
      setNotice(`Created API key ${label}.`);
    } catch {
      setError("The key was not created. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function rotateKey(key: ApiKeyItem) {
    if (!onRotate || rotating) return;
    setFailure("");
    setRotating(key.id);
    try {
      const next = await onRotate(key.id);
      setSecret(next.secret);
      change(current.map((item) => (item.id === key.id ? { ...item, prefix: next.secret.slice(0, 13), expiringSoon: false, expires: next.expires ?? item.expires } : item)));
      setNotice(`Rotated key ${key.label}. Copy the new secret now.`);
    } catch {
      setFailure(`${key.label} was not rotated. The old secret still works. Try again.`);
    } finally {
      setRotating("");
    }
  }

  return (
    <section
      data-slot="api-keys"
      className={cn("mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10", className)}
      {...rest}
    >
      <p role="status" className="sr-only">
        {notice}
      </p>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 text-muted-foreground">Your servers use these to talk to {workspace}. Keep them out of browsers and apps.</p>
        </div>
        {onCreate ? <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (!next) setError(""); }}>
          <DialogTrigger render={<Button />}>
            <PlusIcon /> Create API key
          </DialogTrigger>
          <DialogContent>
            <form
              method="post"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                void handleCreate();
              }}
            >
              <DialogHeader>
                <DialogTitle>Create API key</DialogTitle>
                <DialogDescription>You will see the secret once, right after this.</DialogDescription>
              </DialogHeader>
              <DialogBody>
                <Field label="Key name" error={error}>
                  <Input
                    autoFocus
                    placeholder="Warehouse sync service"
                    value={draftLabel}
                    onValueChange={(next) => { setDraftLabel(next); setError(""); }}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Environment">
                    <Select
                      aria-label="Environment"
                      value={draftEnv}
                      onValueChange={(next) => next && setDraftEnv(next as "Live" | "Test")}
                      options={[
                        { value: "Live", label: "Live" },
                        { value: "Test", label: "Test" },
                      ]}
                    />
                  </Field>
                  <Field label="Expires after">
                    <Select
                      aria-label="Expires after"
                      value={draftExpiry}
                      onValueChange={(next) => next && setDraftExpiry(next)}
                      options={[
                        { value: "30d", label: "30 days" },
                        { value: "90d", label: "90 days" },
                        { value: "never", label: "Never" },
                      ]}
                    />
                  </Field>
                </div>
                <fieldset>
                  <legend className="mb-2.5 text-[13px] font-medium">This key can</legend>
                  <div className="grid grid-cols-2 gap-2.5">
                    {Object.entries(allScopes).map(([scope, label]) => (
                      <Checkbox key={scope} checked={draftScopes.includes(scope)} onCheckedChange={(on) => setDraftScopes((prev) => (on ? [...prev, scope] : prev.filter((item) => item !== scope)))}>
                        {label}
                      </Checkbox>
                    ))}
                  </div>
                </fieldset>
              </DialogBody>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" loading={busy}>
                  Generate key
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog> : null}
      </header>

      {failure ? <Alert tone="destructive" title={failure} /> : null}

      {secret ? (
        <Card>
          <CardContent>
            <p className="font-medium">Copy your secret key now. You will not see it again.</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <code className="min-w-48 flex-1 truncate font-mono text-base">{secret}</code>
              <CopyButton value={secret} label="Copy key" variant="primary" />
              <Button variant="outline" onClick={() => setSecret("")}>Done</Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <div className="flex flex-wrap items-center gap-2.5">
        <SegmentedControl
          size="sm"
          aria-label="Show keys"
          value={envFilter}
          onValueChange={setEnvFilter}
          options={[
            { value: "all", label: "All" },
            { value: "Live", label: "Live" },
            { value: "Test", label: "Test" },
          ]}
        />
        <InputGroup leading={<SearchIcon />} className="w-full sm:ms-auto sm:max-w-64">
          <Input type="search" aria-label="Find a key" placeholder="Find a key" value={query} onValueChange={setQuery} />
        </InputGroup>
      </div>

      <Card>
        {visible.length ? (
          <>
            <div aria-hidden className={cn("hidden gap-x-4 border-b border-border px-(--pad) py-2.5 text-xs font-medium text-muted-foreground lg:grid", columns)}>
              <span>Key</span>
              <span>Can</span>
              <span className="pe-3 text-end">Requests today</span>
              <span>Last used</span>
              <span>Expires</span>
            </div>
            <ul className="divide-y divide-border">
              {visible.map((key) => (
                <li key={key.id} className={cn("grid grid-cols-2 items-center gap-x-4 gap-y-2.5 px-(--pad) py-3.5 text-[13px] text-muted-foreground lg:py-3", columns)}>
                  <div className="min-w-0 max-lg:col-span-2">
                    <p className="truncate text-sm font-medium text-foreground">{key.label}</p>
                    <code className="font-mono text-xs">{key.prefix ?? "ksl_live"}…</code>
                  </div>
                  <span className="max-lg:col-span-2">{(key.scopes ?? []).map((scope, i) => (i ? (allScopes[scope] ?? scope).toLowerCase() : (allScopes[scope] ?? scope))).join(", ")}</span>
                  <span className="tabular-nums max-lg:hidden lg:pe-3 lg:text-end">{key.requests24h?.toLocaleString("en-US")}</span>
                  <span className="tabular-nums"><span className="lg:sr-only">Used </span>{key.lastUsed ?? "Recently"}</span>
                  <span className="tabular-nums">
                    {key.expiringSoon ? <Badge dot tone="warning" className="text-[13px]"><span className="lg:sr-only">Expires </span>{key.expires}</Badge> : <><span className="lg:sr-only">Expires </span>{key.expires ?? "Never"}</>}
                  </span>
                  <div className="-me-2.5 flex max-lg:col-span-2 max-lg:-ms-2.5 lg:justify-end">
                    {onRotate ? (
                      <Button variant="ghost" size="sm" aria-label={`Rotate ${key.label}`} loading={rotating === key.id} onClick={() => void rotateKey(key)}>
                        Rotate
                      </Button>
                    ) : null}
                    {onRevoke ? (
                      <AlertDialog
                        title={`Revoke ${key.label}?`}
                        description="Anything still using this key stops working right away."
                        confirmLabel="Revoke key"
                        tone="destructive"
                        trigger={<Button variant="ghost" size="sm" aria-label={`Revoke ${key.label}`} disabled={busy}>Revoke</Button>}
                        onConfirm={async () => {
                          setFailure("");
                          try {
                            await onRevoke(key.id);
                          } catch (reason) {
                            setFailure(`${key.label} was not revoked and still works. Try again.`);
                            throw reason;
                          }
                          change(current.filter((entry) => entry.id !== key.id));
                          setNotice(`Revoked ${key.label}.`);
                        }}
                      />
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <EmptyState title="No keys here" description={current.length ? "Try another name, or show all keys." : "Create a key to connect your first server."} />
        )}
      </Card>
    </section>
  );
}
