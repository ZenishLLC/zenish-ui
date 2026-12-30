"use client";

import { KeyIcon, PlusIcon, RefreshCwIcon, SearchIcon, ShieldAlertIcon, Trash2Icon } from "lucide-react";
import { type ComponentProps, useMemo, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Input, InputGroup } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Stat } from "@/components/ui/stat";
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

export type ApiKeysProps = Omit<
  ComponentProps<"section">,
  "heading" | "onCreate" | "onRotate" | "onRevoke" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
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

const allScopes = ["events:read", "events:write", "billing:read", "webhooks:manage"];

const defaultKeys: ApiKeyItem[] = [
  { id: "k-prod", label: "Production ingestion worker", prefix: "ksl_live_9a4f", env: "Live", scopes: ["events:write", "events:read"], lastUsed: "2 min ago", requests24h: 148200, expires: "Nov 12, 2027" },
  { id: "k-billing", label: "Ledger nightly sync", prefix: "ksl_live_3c8e", env: "Live", scopes: ["billing:read"], lastUsed: "3 hours ago", requests24h: 4120, expires: "Jun 2, 2027", expiringSoon: true },
  { id: "k-hooks", label: "Webhook dispatcher", prefix: "ksl_live_7b12", env: "Live", scopes: ["webhooks:manage", "events:read"], lastUsed: "14 min ago", requests24h: 29450, expires: "Never" },
  { id: "k-ci", label: "CI integration runner", prefix: "ksl_test_4d90", env: "Test", scopes: ["events:read", "events:write"], lastUsed: "42 min ago", requests24h: 8910, expires: "Sep 1, 2027" },
  { id: "k-stage", label: "Staging preview backend", prefix: "ksl_test_8e21", env: "Test", scopes: ["events:read", "billing:read"], lastUsed: "Yesterday", requests24h: 1340, expires: "Aug 15, 2027" },
  { id: "k-cli", label: "Local developer CLI", prefix: "ksl_test_1f09", env: "Test", scopes: ["events:read"], lastUsed: "5 days ago", requests24h: 64, expires: "May 29, 2027", expiringSoon: true },
];

export function ApiKeys({
  heading = "API keys",
  workspace = "Kestrel API",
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

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return current.filter((item) => {
      if (envFilter !== "all" && (item.env ?? "Live") !== envFilter) return false;
      if (!q) return true;
      return `${item.label} ${item.prefix ?? ""} ${(item.scopes ?? []).join(" ")}`.toLowerCase().includes(q);
    });
  }, [current, envFilter, query]);

  const totalCalls = current.reduce((sum, key) => sum + (key.requests24h ?? 0), 0);
  const liveCount = current.filter((k) => (k.env ?? "Live") === "Live").length;
  const expiringCount = current.filter((k) => k.expiringSoon).length;

  async function handleCreate() {
    if (busy || !onCreate) return;
    const label = draftLabel.trim();
    if (!label) {
      setError("Enter a descriptive name for this key.");
      return;
    }
    if (current.some((k) => k.label.toLowerCase() === label.toLowerCase())) {
      setError("A key with that name already exists.");
      return;
    }
    if (!draftScopes.length) {
      setError("Select at least one permission scope.");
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
          lastUsed: "Never used",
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
      setError("Key creation failed. Try again.");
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
      className={cn("mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <p role="status" className="sr-only">
        {notice}
      </p>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 text-muted-foreground">{workspace} · Server-side credentials with scoped access and rotation.</p>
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
                <DialogDescription>Secrets are shown once after creation. Keep them on your server.</DialogDescription>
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
                  <Field label="Expiration">
                    <Select
                      aria-label="Expiration"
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
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-1 text-[13px] font-medium">Permission scopes</legend>
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-tray p-3">
                    {allScopes.map((scope) => (
                      <Checkbox
                        key={scope}
                        checked={draftScopes.includes(scope)}
                        onCheckedChange={(checked) =>
                          setDraftScopes((prev) => (checked ? [...prev, scope] : prev.filter((s) => s !== scope)))
                        }
                      >
                        <span className="font-mono text-xs">{scope}</span>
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

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-4"><Stat label="Active keys" value={String(current.length)} /></Card>
        <Card className="p-4"><Stat label="Live credentials" value={String(liveCount)} /></Card>
        <Card className="p-4"><Stat label="Requests (24h)" value={totalCalls.toLocaleString("en-US")} /></Card>
        <Card className="p-4"><Stat label="Expiring soon" value={String(expiringCount)} /></Card>
      </div>

      {failure ? <Alert tone="destructive" title={failure} /> : null}

      {/* One-time secret reveal */}
      {secret ? (
        <Alert tone="warning" icon={<ShieldAlertIcon />} title="Copy your secret key now. It is shown only once.">
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 truncate rounded-lg border border-border bg-card px-2.5 py-1.5 font-mono text-xs text-foreground">
              {secret}
            </code>
            <CopyButton value={secret} aria-label="Copy secret key" />
            <Button variant="outline" size="sm" onClick={() => setSecret("")}>
              Done
            </Button>
          </div>
        </Alert>
      ) : null}

      {/* Filter toolbar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <SegmentedControl
          size="sm"
          aria-label="Filter by environment"
          value={envFilter}
          onValueChange={(next) => setEnvFilter(next as "all" | "Live" | "Test")}
          options={[
            { value: "all", label: `All (${current.length})` },
            { value: "Live", label: `Live (${liveCount})` },
            { value: "Test", label: `Test (${current.length - liveCount})` },
          ]}
        />
        <InputGroup leading={<SearchIcon />} className="w-full sm:ms-auto sm:max-w-64">
          <Input
            type="search"
            aria-label="Search API keys"
            placeholder="Search keys or scopes"
            value={query}
            onValueChange={setQuery}
          />
        </InputGroup>
      </div>

      {/* Keys list */}
      <Card className="overflow-hidden">
        {visible.length ? (
          <ul className="divide-y divide-border">
            {visible.map((key) => (
              <li key={key.id} className="flex flex-wrap items-center gap-4 px-4 py-4 sm:px-5">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tray text-muted-foreground">
                  <KeyIcon className="size-4" aria-hidden />
                </span>
                <div className="min-w-52 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{key.label}</span>
                    <Badge tone={key.env === "Test" ? "neutral" : "brand"} size="sm">
                      {key.env ?? "Live"}
                    </Badge>
                    {key.expiringSoon ? (
                      <Badge tone="warning" size="sm" dot>
                        Expires {key.expires}
                      </Badge>
                    ) : null}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <code className="font-mono text-foreground/80">{key.prefix ?? "ksl_live_xxxx"}••••</code>
                    <span>Last used {key.lastUsed ?? "recently"}</span>
                    {key.requests24h !== undefined ? (
                      <span className="tabular-nums">{key.requests24h.toLocaleString("en-US")} req / 24h</span>
                    ) : null}
                    {!key.expiringSoon && key.expires ? <span>Expires {key.expires}</span> : null}
                  </div>
                  {key.scopes?.length ? (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {key.scopes.map((scope) => (
                        <Badge key={scope} tone="outline" size="sm" className="font-mono font-normal">
                          {scope}
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="flex items-center gap-1.5">
                  {onRotate ? <Button
                    variant="outline"
                    size="sm"
                    aria-label={`Rotate ${key.label}`}
                    loading={rotating === key.id}
                    onClick={() => void rotateKey(key)}
                  >
                    <RefreshCwIcon /> Rotate
                  </Button> : null}
                  {onRevoke ? <AlertDialog
                    title={`Revoke ${key.label}?`}
                    description="Requests authenticating with this key will immediately return HTTP 401."
                    confirmLabel="Revoke key"
                    tone="destructive"
                    trigger={
                      <Button variant="ghost" size="sm" aria-label={`Revoke ${key.label}`} disabled={busy}>
                        <Trash2Icon /> Revoke
                      </Button>
                    }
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
                  /> : null}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            className="py-12"
            icon={<KeyIcon />}
            title="No matching API keys"
            description="Create a new key or adjust your environment filter."
          />
        )}
      </Card>
    </section>
  );
}
