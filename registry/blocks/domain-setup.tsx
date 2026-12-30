"use client";

import { CheckCircle2Icon, GlobeIcon, LockIcon, PlusIcon, RefreshCwIcon, ShieldCheckIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type DomainRecord = {
  id: string;
  type: "CNAME" | "TXT" | "CAA";
  host: string;
  value: string;
  ttl: string;
  verified: boolean;
};

export type DomainEntry = {
  hostname: string;
  role: string;
  status: "Verified" | "Pending DNS";
  ssl: string;
};

export type DomainSetupProps = Omit<ComponentProps<"section">, "heading" | "domain" | "target" | "onVerify"> & {
  heading?: string;
  workspace?: string;
  domain?: string;
  target?: string;
  onVerify?: (domain: string) => Promise<boolean>;
};

const initialDomains: DomainEntry[] = [
  { hostname: "docs.meridianlabs.example", role: "Documentation portal", status: "Pending DNS", ssl: "Waiting for CNAME" },
  { hostname: "app.meridianlabs.example", role: "Primary workspace", status: "Verified", ssl: "TLS 1.3 · Auto-renew" },
  { hostname: "status.meridianlabs.example", role: "Public status page", status: "Verified", ssl: "TLS 1.3 · Auto-renew" },
];

export function DomainSetup({
  heading = "Custom domains",
  workspace = "Sable Hosting",
  domain = "docs.meridianlabs.example",
  target = "edge.sablehost.example",
  onVerify,
  className,
  ...rest
}: DomainSetupProps) {
  const [domains, setDomains] = useState<DomainEntry[]>(() =>
    domain === initialDomains[0]!.hostname
      ? initialDomains
      : [{ hostname: domain, role: "Primary portal", status: "Pending DNS", ssl: "Waiting for CNAME" }, ...initialDomains.slice(1)],
  );
  const [activeHost, setActiveHost] = useState(domain);
  const [newHost, setNewHost] = useState("");
  const [hostError, setHostError] = useState("");
  const [hsts, setHsts] = useState(true);
  const [busy, setBusy] = useState(false);
  const [verifyError, setVerifyError] = useState(false);
  const [records, setRecords] = useState<DomainRecord[]>([
    { id: "r1", type: "CNAME", host: domain, value: target, ttl: "300", verified: false },
    { id: "r2", type: "TXT", host: `_sable-verify.${domain}`, value: "sable-site-verify=8f2a9c41d7e0", ttl: "300", verified: true },
    { id: "r3", type: "CAA", host: domain, value: '0 issue "letsencrypt.org"', ttl: "3600", verified: true },
  ]);

  const currentDomain = domains.find((d) => d.hostname === activeHost) ?? domains[0]!;
  const isVerified = currentDomain.status === "Verified";

  function addDomain() {
    const clean = newHost.trim().toLowerCase();
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(clean)) {
      setHostError("Enter a valid hostname such as portal.company.example.");
      return;
    }
    if (domains.some((d) => d.hostname === clean)) {
      setHostError("That hostname is already connected.");
      return;
    }
    setDomains((prev) => [{ hostname: clean, role: "Custom portal", status: "Pending DNS", ssl: "Waiting for CNAME" }, ...prev]);
    setActiveHost(clean);
    setRecords((prev) =>
      prev.map((rec) =>
        rec.type === "CNAME" ? { ...rec, host: clean, verified: false } : rec.type === "TXT" ? { ...rec, host: `_sable-verify.${clean}`, verified: false } : { ...rec, host: clean },
      ),
    );
    setNewHost("");
    setHostError("");
    setVerifyError(false);
  }

  async function checkDns() {
    setBusy(true);
    setVerifyError(false);
    try {
      const ok = onVerify ? await onVerify(activeHost) : true;
      if (ok) {
        setRecords((prev) => prev.map((r) => ({ ...r, verified: true })));
        setDomains((prev) =>
          prev.map((d) => (d.hostname === activeHost ? { ...d, status: "Verified", ssl: "TLS 1.3 · Auto-renew" } : d)),
        );
      } else {
        setVerifyError(true);
      }
    } catch {
      setVerifyError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      data-slot="domain-setup"
      className={cn("mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 text-muted-foreground">{workspace} · Point DNS records at our edge network and manage TLS certificates.</p>
        </div>
        <form
          method="post"
          noValidate
          className="flex w-full flex-wrap items-start gap-2 sm:w-auto"
          onSubmit={(event) => {
            event.preventDefault();
            addDomain();
          }}
        >
          <Field label="Add custom domain" error={hostError} className="min-w-56 flex-1 [&>div:first-child]:sr-only">
            <Input
              aria-label="Add custom domain"
              placeholder="portal.company.example"
              value={newHost}
              onValueChange={(next) => { setNewHost(next); setHostError(""); }}
            />
          </Field>
          <Button type="submit">
            <PlusIcon /> Add domain
          </Button>
        </form>
      </header>

      {/* Connected domains */}
      <Card variant="tray">
        <div className="grid gap-1.5 sm:grid-cols-3">
          {domains.map((entry) => {
            const active = entry.hostname === activeHost;
            return (
              <button
                key={entry.hostname}
                type="button"
                aria-pressed={active}
                onClick={() => { setActiveHost(entry.hostname); setVerifyError(false); }}
                className={cn(
                  "flex flex-col gap-1.5 rounded-[calc(var(--radius-2xl)-4px)] border p-3.5 text-start transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                  active ? "border-brand bg-card shadow-xs" : "border-border bg-card/70 hover:bg-card",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <GlobeIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                  <Badge tone={entry.status === "Verified" ? "success" : "warning"} size="sm" dot>
                    {entry.status}
                  </Badge>
                </div>
                <p className="truncate font-mono text-[13px] font-medium">{entry.hostname}</p>
                <p className="text-xs text-muted-foreground">{entry.role}</p>
              </button>
            );
          })}
        </div>
      </Card>

      {/* DNS records card */}
      <Card className="overflow-hidden">
        <CardHeader className="max-sm:flex max-sm:flex-col max-sm:gap-2">
          <CardTitle className="font-mono text-sm">{currentDomain.hostname}</CardTitle>
          <CardDescription>
            Add these records at your DNS provider. Most providers propagate CNAME updates within 5 to 15 minutes.
          </CardDescription>
          <div data-slot="card-action">
            <Button size="sm" loading={busy} onClick={() => void checkDns()}>
              <RefreshCwIcon /> Check DNS
            </Button>
          </div>
        </CardHeader>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">Type</TableHead>
              <TableHead>Host</TableHead>
              <TableHead>Value</TableHead>
              <TableHead className="hidden w-16 sm:table-cell">TTL</TableHead>
              <TableHead className="w-28 text-end">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.map((rec) => {
              const ok = isVerified || rec.verified;
              return (
                <TableRow key={rec.id}>
                  <TableCell>
                    <Badge tone="outline" size="sm" className="font-mono">{rec.type}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <code className="max-w-44 truncate font-mono text-xs">{rec.host}</code>
                      <CopyButton value={rec.host} aria-label={`Copy ${rec.type} host`} />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <code className="max-w-52 truncate font-mono text-xs">{rec.value}</code>
                      <CopyButton value={rec.value} aria-label={`Copy ${rec.type} value`} />
                    </div>
                  </TableCell>
                  <TableCell className="hidden font-mono text-xs text-muted-foreground tabular-nums sm:table-cell">
                    {rec.ttl}
                  </TableCell>
                  <TableCell className="text-end">
                    <Badge tone={ok ? "success" : "warning"} dot>
                      {ok ? "Verified" : "Pending"}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        <CardContent className="border-t border-border pt-4">
          {isVerified ? (
            <Alert tone="success" icon={<CheckCircle2Icon />} title="Domain verified and serving traffic">
              HTTPS traffic for {currentDomain.hostname} is active with an automatically renewed TLS 1.3 certificate.
            </Alert>
          ) : verifyError ? (
            <Alert tone="destructive" title="DNS record not detected yet">
              Confirm the CNAME target points to {target} with proxy mode turned off, then check again.
            </Alert>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <LockIcon className="size-3.5" aria-hidden />
                TLS certificate will be provisioned automatically once the CNAME resolves.
              </span>
              <span className="tabular-nums">Last checked: 4 min ago</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* TLS & Security */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tray text-muted-foreground">
              <ShieldCheckIcon className="size-4" aria-hidden />
            </span>
            <div>
              <p className="font-medium">Enforce HTTPS and HSTS</p>
              <p className="text-xs text-muted-foreground">Redirect all HTTP requests to HTTPS and publish Strict-Transport-Security headers.</p>
            </div>
          </div>
          <Switch aria-label="Enforce HTTPS and HSTS" checked={hsts} onCheckedChange={setHsts} />
        </CardContent>
      </Card>
    </section>
  );
}
