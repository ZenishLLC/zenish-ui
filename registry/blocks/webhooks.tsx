"use client";

import { ChevronRightIcon, PlusIcon } from "lucide-react";
import { type ComponentProps, Fragment, useState } from "react";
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

export type WebhooksProps = Omit<ComponentProps<"section">, "value" | "defaultValue"> & {
  heading?: string;
  description?: string;
  value?: WebhookEndpoint[];
  defaultValue?: WebhookEndpoint[];
  onValueChange?: (next: WebhookEndpoint[]) => void;
  /** Registers the endpoint and returns its signing secret. Without it, people cannot add endpoints here. */
  onCreate?: (endpoint: { url: string; description: string; events: string[] }) => Promise<{ signingSecret: string }>;
  /** Sends a real test event and returns what came back. Without it, there is no Send test button. */
  onTest?: (url: string) => Promise<WebhookDelivery>;
  /** Sends a failed event again. Without it, there is no Retry button. */
  onRetry?: (url: string, deliveryId: string) => Promise<WebhookDelivery>;
  /** Removes the endpoint on your server. Without it, there is no Remove button. */
  onRemove?: (url: string) => Promise<void>;
};

const columns = "md:grid-cols-[minmax(0,1fr)_6rem_5.5rem_3rem]";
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
    description: "Updates the accounting ledger",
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
    description: "Alerts the risk team",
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
    description: "Keeps the customer list current",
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
    description: "For testing, paused during the release",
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
  description = "We call these addresses when something happens in your account.",
  value,
  defaultValue = defaultEndpoints,
  onValueChange,
  onCreate,
  onTest,
  onRetry,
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
      setError("Enter a full address that starts with https:// and has no password in it.");
      return;
    }
    if (current.some((item) => item.url === parsed.href)) {
      setError("You have already added this address.");
      return;
    }
    if (!pickedEvents.length) {
      setError("Choose at least one event.");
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

  async function send(url: string, work: () => Promise<WebhookDelivery>, key: string) {
    if (busy) return;
    setFailure("");
    setBusy(key);
    try {
      const delivery = await work();
      change(current.map((item) => (item.url === url ? { ...item, deliveries: [delivery, ...(item.deliveries ?? [])] } : item)));
      setNotice(`${url} answered with ${delivery.status}.`);
    } catch {
      setFailure(`Nothing was sent to ${url}. Try again.`);
    } finally {
      setBusy("");
    }
  }

  return (
    <section
      data-slot="webhooks"
      className={cn("mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10", className)}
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
                <DialogTitle>Add an endpoint</DialogTitle>
                <DialogDescription>Each call is signed, so your server can check that it came from us.</DialogDescription>
              </DialogHeader>
              <DialogBody>
                <Field label="Address" error={error}>
                  <Input
                    autoFocus
                    type="url"
                    autoComplete="url"
                    placeholder="https://api.example.com/webhooks"
                    value={urlInput}
                    onValueChange={(next) => { setUrlInput(next); setError(""); }}
                  />
                </Field>
                <Field label="What it is for" hint="Optional">
                  <Input
                    placeholder="Order fulfillment listener"
                    value={descInput}
                    onValueChange={setDescInput}
                  />
                </Field>
                <fieldset>
                  <legend className="mb-2.5 text-[13px] font-medium">Call it for</legend>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {eventCatalog.map((name) => (
                      <Checkbox key={name} checked={pickedEvents.includes(name)} onCheckedChange={(on) => setPickedEvents((prev) => (on ? [...prev, name] : prev.filter((item) => item !== name)))}>
                        <span className="font-mono text-xs">{name}</span>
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

      <Card>
        {current.length ? (
          <>
            <div aria-hidden className={cn("hidden gap-x-4 border-b border-border px-(--pad) py-2.5 text-xs font-medium text-muted-foreground md:grid", columns)}>
              <span className="ps-7">Endpoint</span>
              <span>Status</span>
              <span className="text-end">Delivered</span>
              <span className="text-end">On</span>
            </div>
            <ul className="divide-y divide-border">
              {current.map((item) => {
                const open = expanded === item.url;
                const failing = (item.deliveries?.[0]?.status ?? 200) >= 400;
                return (
                  <li key={item.url}>
                    <div className={cn("relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 px-(--pad) py-3.5 transition-colors hover:bg-foreground/[0.025]", columns)}>
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setExpanded(open ? "" : item.url)}
                        className="flex min-w-0 cursor-default items-start gap-3 text-start outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
                      >
                        <ChevronRightIcon className={cn("mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform duration-200 rtl:-scale-x-100", open && "rotate-90")} aria-hidden />
                        <span className="min-w-0">
                          <span className="block font-medium">{item.url.replace("https://", "").split("/").map((part, i) => <Fragment key={i}>{i ? <>/<wbr /></> : null}{part}</Fragment>)}</span>
                          {item.description ? <span className="block text-[13px] text-muted-foreground">{item.description}</span> : null}
                        </span>
                      </button>
                      <Badge dot tone={!item.enabled ? "neutral" : failing ? "destructive" : "success"} className="text-[13px] max-md:col-start-1 max-md:row-start-2 max-md:ms-7">
                        {!item.enabled ? "Paused" : failing ? "Failing" : "Working"}
                      </Badge>
                      <span className="text-end text-[13px] text-muted-foreground tabular-nums max-md:hidden">{item.successRate ?? "None yet"}</span>
                      <Switch
                        aria-label={`Turn on ${item.url}`}
                        className="relative z-1 justify-self-end max-md:col-start-2 max-md:row-start-1"
                        checked={item.enabled}
                        onCheckedChange={(enabled) => change(current.map((entry) => (entry.url === item.url ? { ...entry, enabled } : entry)))}
                      />
                    </div>

                    {open ? (
                      <div className="grid gap-x-10 gap-y-6 px-(--pad) pt-2 pb-6 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] md:ps-12">
                        <dl className="grid content-start gap-5 text-[13px]">
                          {item.events?.length ? (
                            <div>
                              <dt className="text-muted-foreground">Called for</dt>
                              {item.events.map((name) => (
                                <dd key={name} className="mt-1 font-mono text-xs">{name}</dd>
                              ))}
                            </div>
                          ) : null}
                          {item.signingSecret ? (
                            <div>
                              <dt className="text-muted-foreground">Signing secret</dt>
                              <dd className="flex items-center gap-1 font-mono text-xs">
                                {item.signingSecret}
                                <CopyButton value={item.signingSecret} aria-label="Copy signing secret" />
                              </dd>
                            </div>
                          ) : null}
                        </dl>
                        <div>
                          <h2 className="text-[13px] text-muted-foreground">Latest calls</h2>
                          {item.deliveries?.length ? (
                            <ul className="mt-1 divide-y divide-border text-[13px]">
                              {item.deliveries.map((call) => (
                                <li key={call.id} className="grid min-h-9 grid-cols-[minmax(0,1fr)_auto_5.5rem] items-center gap-x-4 sm:grid-cols-[minmax(0,1fr)_auto_4.5rem_5.5rem]">
                                  <span className="flex min-w-0 flex-wrap items-center gap-x-3">
                                    <code className="font-mono text-xs">{call.event}</code>
                                    {call.status >= 400 && onRetry ? (
                                      <Button variant="link" size="sm" loading={busy === call.id} onClick={() => void send(item.url, () => onRetry(item.url, call.id), call.id)}>Retry</Button>
                                    ) : null}
                                  </span>
                                  <Badge dot tone={call.status < 300 ? "success" : "destructive"}>{call.status}</Badge>
                                  <span className="text-end text-muted-foreground tabular-nums max-sm:hidden">{call.duration}</span>
                                  <span className="text-end text-muted-foreground tabular-nums">{call.time}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="mt-2 text-[13px]">Nothing yet. Send a test to see if it answers.</p>
                          )}
                          <div className="mt-4 flex gap-2">
                            {onTest ? (
                              <Button variant="outline" size="sm" aria-label={`Send test to ${item.url}`} loading={busy === item.url} onClick={() => void send(item.url, () => onTest(item.url), item.url)}>
                                Send test
                              </Button>
                            ) : null}
                            {onRemove ? (
                              <AlertDialog
                                title="Remove this endpoint?"
                                description={`We stop calling ${item.url}.`}
                                confirmLabel="Remove endpoint"
                                tone="destructive"
                                trigger={<Button variant="ghost" size="sm" aria-label={`Remove ${item.url}`}>Remove</Button>}
                                onConfirm={async () => {
                                  setFailure("");
                                  try {
                                    await onRemove(item.url);
                                  } catch (reason) {
                                    setFailure(`${item.url} was not removed and still gets calls. Try again.`);
                                    throw reason;
                                  }
                                  change(current.filter((entry) => entry.url !== item.url));
                                  setNotice(`Removed ${item.url}.`);
                                }}
                              />
                            ) : null}
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <EmptyState title="No endpoints yet" description="Add an address on your server, and we will call it when something happens." />
        )}
      </Card>
    </section>
  );
}
