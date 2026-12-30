"use client";

import { AlertTriangleIcon, ArrowRightLeftIcon, DownloadIcon, PauseCircleIcon, Trash2Icon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type DangerZoneProps = Omit<ComponentProps<"section">, "heading" | "workspace" | "onDelete"> & {
  heading?: string;
  workspace?: string;
  onDelete?: (name: string) => void | Promise<void>;
};

export function DangerZone({
  heading = "Danger zone",
  workspace = "Kestrel API",
  onDelete,
  className,
  ...rest
}: DangerZoneProps) {
  const [confirmText, setConfirmText] = useState("");
  const [newOwner, setNewOwner] = useState("kenji@kestrelapi.example");
  const [paused, setPaused] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  return (
    <section
      data-slot="danger-zone"
      className={cn("mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <p role="status" className="sr-only">{notice}</p>

      <header>
        <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
        <p className="mt-1 text-muted-foreground">
          Irreversible and service-impacting controls for <span className="font-medium text-foreground">{workspace}</span>.
        </p>
      </header>

      {/* Pre-action export */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-medium">Export workspace archive first</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Download invoices, audit logs, webhook schemas and team rosters as a ZIP bundle.</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setNotice(`Started archive export for ${workspace}.`)}>
            <DownloadIcon /> Export archive
          </Button>
        </CardContent>
      </Card>

      {deleted ? (
        <Alert tone="destructive" icon={<AlertTriangleIcon />} title={`${workspace} scheduled for deletion`}>
          All live API tokens have been revoked. Stored archives will be purged after the 7-day compliance window.
        </Alert>
      ) : (
        <Card className="overflow-hidden border-destructive/30">
          <CardHeader className="border-b border-destructive/20 bg-destructive/5">
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangleIcon className="size-4" aria-hidden />
              Sensitive workspace operations
            </CardTitle>
            <CardDescription>Each action requires explicit confirmation and is written to the security audit log.</CardDescription>
          </CardHeader>

          <div className="divide-y divide-border">
            {/* Transfer ownership */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
              <div className="min-w-52 flex-1">
                <p className="font-medium">Transfer ownership</p>
                <p className="mt-0.5 text-xs text-muted-foreground">Hand primary billing and deletion authority to another verified admin.</p>
              </div>
              <AlertDialog
                title={`Transfer ${workspace} ownership?`}
                description="You will be downgraded to Admin immediately after transfer."
                confirmLabel="Transfer ownership"
                trigger={
                  <Button variant="outline" size="sm">
                    <ArrowRightLeftIcon /> Transfer
                  </Button>
                }
                onConfirm={() => setNotice(`Ownership transfer request sent to ${newOwner}.`)}
              >
                <Field label="New workspace owner">
                  <Select
                    aria-label="New workspace owner"
                    value={newOwner}
                    onValueChange={(next) => next && setNewOwner(next)}
                    options={[
                      { value: "kenji@kestrelapi.example", label: "Kenji Takahashi (Admin)" },
                      { value: "sonia@kestrelapi.example", label: "Sonia Patel (Admin)" },
                    ]}
                  />
                </Field>
              </AlertDialog>
            </div>

            {/* Pause ingestion */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
              <div className="min-w-52 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium">Pause live traffic and webhooks</p>
                  {paused ? <Badge tone="warning" size="sm" dot>Paused</Badge> : null}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">Temporarily reject incoming API writes and hold outbound deliveries without deleting data.</p>
              </div>
              <AlertDialog
                title={paused ? `Resume live traffic for ${workspace}?` : `Pause live traffic for ${workspace}?`}
                description={paused ? "API keys and webhook queues will resume immediately." : "Live API requests will return HTTP 503 until resumed."}
                confirmLabel={paused ? "Resume traffic" : "Pause traffic"}
                tone={paused ? "default" : "destructive"}
                trigger={
                  <Button variant="outline" size="sm">
                    <PauseCircleIcon /> {paused ? "Resume" : "Pause traffic"}
                  </Button>
                }
                onConfirm={() => {
                  const next = !paused;
                  setPaused(next);
                  setNotice(next ? "Paused live workspace traffic." : "Resumed live workspace traffic.");
                }}
              />
            </div>

            {/* Permanent delete */}
            <div className="flex flex-col gap-4 bg-destructive/4 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-52 flex-1">
                  <p className="font-medium text-destructive">Delete workspace permanently</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Removes all environments, API keys, webhooks, invoices and member access. This cannot be undone.
                  </p>
                </div>
                <AlertDialog
                  trigger={
                    <Button variant="destructive" size="sm">
                      <Trash2Icon /> Delete workspace
                    </Button>
                  }
                  title={`Delete ${workspace}?`}
                  description="All active credentials will fail immediately and stored data will be queued for permanent removal."
                  confirmLabel="Permanently delete"
                  tone="destructive"
                  confirmDisabled={confirmText !== workspace}
                  onOpenChange={() => { setConfirmText(""); setError(""); }}
                  onConfirm={async () => {
                    try {
                      await onDelete?.(workspace);
                      setDeleted(true);
                      setNotice(`${workspace} deleted.`);
                    } catch {
                      setError("Deletion failed. Try again or contact support.");
                    }
                  }}
                >
                  <Field label={`Type ${workspace} to confirm`}>
                    <Input autoComplete="off" value={confirmText} onValueChange={setConfirmText} />
                  </Field>
                </AlertDialog>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-xl border border-destructive/20 bg-card p-3 text-xs sm:grid-cols-4">
                <div><span className="block font-medium tabular-nums">6 keys</span><span className="text-muted-foreground">Revoked immediately</span></div>
                <div><span className="block font-medium tabular-nums">4 webhooks</span><span className="text-muted-foreground">Deliveries halted</span></div>
                <div><span className="block font-medium tabular-nums">12 members</span><span className="text-muted-foreground">Access removed</span></div>
                <div><span className="block font-medium tabular-nums">18.4 GB</span><span className="text-muted-foreground">Logs purged</span></div>
              </div>

              {error ? <p role="alert" className="text-xs text-destructive">{error}</p> : null}
            </div>
          </div>
        </Card>
      )}
    </section>
  );
}
