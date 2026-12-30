"use client";

import { ChevronDownIcon, ChevronRightIcon, PlusIcon, RefreshCwIcon, SendIcon, Trash2Icon, WebhookIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Stat } from "@/components/ui/stat";
import { Switch } from "@/components/ui/switch";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type WebhookDelivery = { id: string; event: string; status: number; duration: string; time: string };
export type WebhookEndpoint = {
  url: string;
  enabled: boolean;
  description?: string;
  events?: string[];
  successRate?: string;
  signingSecret?: string;
  deliveries?: WebhookDelivery[];
};

export type WebhooksProps = Omit<
  ComponentProps<"section">,
  "heading" | "description" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  description?: string;
  value?: WebhookEndpoint[];
  defaultValue?: WebhookEndpoint[];
  onValueChange?: (next: WebhookEndpoint[]) => void;
  /** Registers the endpoint and returns its signing secret. Without it, people cannot add endpoints here. */
  onCreate?: (endpoint: { url: string; description: string; events: string[] }) => Promise<{ signingSecret: string }>;
  /** Sends a real test event and returns what came back. Without it, there is no Send test button. */
  onTest?: (url: string) => Promise<WebhookDelivery>;
  /** Removes the endpoint on your server. Without it, there is no Remove button. */
  onRemove?: (url: string) => Promise<void>;
};

const eventCatalog = [
  "invoice.paid",
  "invoice.failed",
  "customer.created",
  "subscription.updated",
  "payout.sent",
  "dispute.opened",
];

const defaultEndpoints: WebhookEndpoint[] = [
  {
    url: "https://hooks.quarrypay.example/v2/billing",
    enabled: true,
    description: "Primary accounting ledger consumer",
    events: ["invoice.paid", "invoice.failed", "payout.sent"],
    successRate: "99.8%",
    signingSecret: "whsec_demo_81c4f920a1",
    deliveries: [
      { id: "d1", event: "invoice.paid", status: 200, duration: "118 ms", time: "2 min ago" },
      { id: "d2", event: "payout.sent", status: 200, duration: "142 ms", time: "19 min ago" },
      { id: "d3", event: "invoice.failed", status: 200, duration: "96 ms", time: "1 hour ago" },
    ],
  },
  {
    url: "https://ops.quarrypay.example/alerts/disputes",
    enabled: true,
    description: "Risk desk escalation stream",
    events: ["dispute.opened", "invoice.failed"],
    successRate: "94.2%",
    signingSecret: "whsec_demo_4a09e277b5",
    deliveries: [
      { id: "d4", event: "dispute.opened", status: 502, duration: "2,040 ms", time: "14 min ago" },
      { id: "d5", event: "invoice.failed", status: 200, duration: "184 ms", time: "3 hours ago" },
    ],
  },
  {
    url: "https://crm.quarrypay.example/sync/accounts",
    enabled: true,
    description: "Customer directory updater",
    events: ["customer.created", "subscription.updated"],
    successRate: "100%",
    signingSecret: "whsec_demo_2d7b1130cc",
    deliveries: [
      { id: "d6", event: "subscription.updated", status: 200, duration: "104 ms", time: "38 min ago" },
    ],
  },
  {
    url: "https://staging.quarrypay.example/webhooks",
    enabled: false,
    description: "Staging sandbox listener (paused during release)",
    events: ["invoice.paid", "customer.created"],
    successRate: "98.1%",
    signingSecret: "whsec_demo_9f51c002e4",
    deliveries: [
      { id: "d7", event: "customer.created", status: 200, duration: "210 ms", time: "Yesterday" },
    ],
  },
];

export function Webhooks({
  heading = "Webhooks",
  description = "Deliver signed HTTPS event payloads to your services with automatic retries.",
  value,
  defaultValue = defaultEndpoints,
  onValueChange,
  onCreate,
  onTest,
  onRemove,
  className,
  ...rest
}: WebhooksProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [expanded, setExpanded] = useState<string>(defaultValue[0]?.url ?? "");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [descInput, setDescInput] = useState("");
  const [pickedEvents, setPickedEvents] = useState<string[]>(["invoice.paid", "invoice.failed"]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [failure, setFailure] = useState("");
  const [notice, setNotice] = useState("");

  async function addEndpoint() {
    if (busy || !onCreate) return;
    let parsed: URL;
    try {
      parsed = new URL(urlInput.trim());
      if (parsed.protocol !== "https:" || parsed.username || parsed.password) throw Error();
    } catch {
      setError("Enter a valid HTTPS URL without embedded credentials.");
      return;
    }
    if (current.some((item) => item.url === parsed.href)) {
      setError("This endpoint URL is already registered.");
      return;
    }
    if (!pickedEvents.length) {
      setError("Select at least one event type.");
      return;
    }
    const details = { url: parsed.href, description: descInput.trim(), events: pickedEvents };
    setError("");
    setBusy("create");
    let created: WebhookEndpoint;
    try {
      created = { ...details, enabled: true, deliveries: [], ...(await onCreate(details)) };
    } catch {
      setError("The endpoint was not added. Try again.");
      return;
    } finally {
      setBusy("");
    }
    change([created, ...current]);
    setExpanded(created.url);
    setUrlInput("");
    setDescInput("");
    setError("");
    setDialogOpen(false);
    setNotice(`Registered endpoint ${created.url}.`);
  }

  async function sendTest(url: string) {
    if (busy || !onTest) return;
    setFailure("");
    setBusy(url);
    try {
      const delivery = await onTest(url);
      change(current.map((item) => (item.url === url ? { ...item, deliveries: [delivery, ...(item.deliveries ?? [])] } : item)));
      setExpanded(url);
      setNotice(`Sent test event to ${url} (HTTP ${delivery.status}).`);
    } catch {
      setFailure(`The test event to ${url} was not sent. Try again.`);
    } finally {
      setBusy("");
    }
  }

  const activeCount = current.filter((e) => e.enabled).length;
  const failedCount = current.flatMap((e) => e.deliveries ?? []).filter((d) => d.status >= 400).length;

  return (
    <section
      data-slot="webhooks"
      className={cn("mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <p role="status" className="sr-only">
        {notice}
      </p>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 max-w-2xl text-muted-foreground">{description}</p>
        </div>
        {onCreate ? <Dialog open={dialogOpen} onOpenChange={(next) => { setDialogOpen(next); if (!next) setError(""); }}>
          <DialogTrigger render={<Button />}>
            <PlusIcon /> Add endpoint
          </DialogTrigger>
          <DialogContent>
            <form
              method="post"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                void addEndpoint();
              }}
            >
              <DialogHeader>
                <DialogTitle>Add webhook endpoint</DialogTitle>
                <DialogDescription>Payloads are signed with HMAC-SHA256 using the endpoint secret.</DialogDescription>
              </DialogHeader>
              <DialogBody>
                <Field label="Endpoint URL" error={error}>
                  <Input
                    autoFocus
                    type="url"
                    autoComplete="url"
                    placeholder="https://api.example.com/webhooks"
                    value={urlInput}
                    onValueChange={(next) => { setUrlInput(next); setError(""); }}
                  />
                </Field>
                <Field label="Description">
                  <Input
                    placeholder="Order fulfillment listener"
                    value={descInput}
                    onValueChange={setDescInput}
                  />
                </Field>
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-1 text-[13px] font-medium">Events to send</legend>
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-tray p-3">
                    {eventCatalog.map((ev) => (
                      <Checkbox
                        key={ev}
                        checked={pickedEvents.includes(ev)}
                        onCheckedChange={(checked) =>
                          setPickedEvents((prev) => (checked ? [...prev, ev] : prev.filter((item) => item !== ev)))
                        }
                      >
                        <span className="font-mono text-xs">{ev}</span>
                      </Checkbox>
                    ))}
                  </div>
                </fieldset>
              </DialogBody>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" loading={busy === "create"}>Add endpoint</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog> : null}
      </header>

      {failure ? <Alert tone="destructive" title={failure} /> : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-4"><Stat label="Active endpoints" value={`${activeCount} / ${current.length}`} /></Card>
        <Card className="p-4"><Stat label="24h delivery rate" value="99.4%" change={0.006} /></Card>
        <Card className="p-4"><Stat label="Median latency" value="138 ms" /></Card>
        <Card className="p-4"><Stat label="Failed deliveries" value={String(failedCount)} /></Card>
      </div>

      {current.length ? (
        <div className="flex flex-col gap-3">
          {current.map((item) => {
            const isOpen = expanded === item.url;
            const hasFail = (item.deliveries ?? []).some((d) => d.status >= 400);
            return (
              <Card key={item.url} className="overflow-hidden">
                <div className="flex flex-wrap items-center gap-3 px-4 py-4 sm:px-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-label={`Toggle details for ${item.url}`}
                    onClick={() => setExpanded(isOpen ? "" : item.url)}
                    className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {isOpen ? <ChevronDownIcon className="size-4" /> : <ChevronRightIcon className="size-4 rtl:-scale-x-100" />}
                  </button>
                  <div className="min-w-52 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="font-mono text-[13px] font-medium">{item.url}</code>
                      <Badge tone={!item.enabled ? "neutral" : hasFail ? "warning" : "success"} dot>
                        {!item.enabled ? "Paused" : hasFail ? "Degraded" : "Active"}
                      </Badge>
                    </div>
                    {item.description ? <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p> : null}
                    {item.events?.length ? (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {item.events.map((ev) => (
                          <Badge key={ev} tone="outline" size="sm" className="font-mono font-normal">
                            {ev}
                          </Badge>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2">
                    {item.successRate ? (
                      <span className="hidden text-xs text-muted-foreground tabular-nums sm:inline">{item.successRate} ok</span>
                    ) : null}
                    {onTest ? (
                      <Button variant="outline" size="xs" aria-label={`Send test to ${item.url}`} loading={busy === item.url} onClick={() => void sendTest(item.url)}>
                        <SendIcon /> Send test
                      </Button>
                    ) : null}
                    <Switch
                      aria-label={`Enable ${item.url}`}
                      checked={item.enabled}
                      onCheckedChange={(enabled) =>
                        change(current.map((entry) => (entry.url === item.url ? { ...entry, enabled } : entry)))
                      }
                    />
                    {onRemove ? <AlertDialog
                      title="Remove webhook endpoint?"
                      description={`Events will stop being sent to ${item.url}.`}
                      confirmLabel="Remove endpoint"
                      tone="destructive"
                      trigger={
                        <Button variant="ghost" size="icon-sm" aria-label={`Remove ${item.url}`}>
                          <Trash2Icon />
                        </Button>
                      }
                      onConfirm={async () => {
                        setFailure("");
                        try {
                          await onRemove(item.url);
                        } catch (reason) {
                          setFailure(`${item.url} was not removed and still receives events. Try again.`);
                          throw reason;
                        }
                        change(current.filter((entry) => entry.url !== item.url));
                        setNotice(`Removed ${item.url}.`);
                      }}
                    /> : null}
                  </div>
                </div>

                {isOpen ? (
                  <div className="border-t border-border bg-tray/60 px-4 py-3.5 sm:px-5">
                    {item.signingSecret ? <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-muted-foreground">Signing secret</span>
                      <div className="flex items-center gap-1.5">
                        <code className="rounded-md border border-border bg-card px-2 py-1 font-mono text-xs">
                          {item.signingSecret}
                        </code>
                        <CopyButton value={item.signingSecret} aria-label="Copy signing secret" />
                      </div>
                    </div> : null}
                    <p className="mb-2 text-xs font-medium text-muted-foreground">Recent deliveries</p>
                    {item.deliveries?.length ? (
                      <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                        {item.deliveries.map((del) => (
                          <div key={del.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs">
                            <div className="flex items-center gap-2">
                              <Badge tone={del.status < 300 ? "success" : "destructive"} size="sm">
                                {del.status}
                              </Badge>
                              <code className="font-mono">{del.event}</code>
                            </div>
                            <div className="flex items-center gap-3 text-muted-foreground tabular-nums">
                              <span>{del.duration}</span>
                              <span>{del.time}</span>
                              {del.status >= 400 ? (
                                <Button variant="ghost" size="xs" onClick={() => sendTest(item.url)}>
                                  <RefreshCwIcon /> Retry
                                </Button>
                              ) : null}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="rounded-xl border border-border bg-card px-3 py-4 text-center text-xs text-muted-foreground">
                        No deliveries recorded yet. Send a test event to verify connectivity.
                      </p>
                    )}
                  </div>
                ) : null}
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <EmptyState
            className="py-12"
            icon={<WebhookIcon />}
            title="No webhook endpoints"
            description="Add an HTTPS endpoint to receive real-time event notifications."
          />
        </Card>
      )}
    </section>
  );
}
