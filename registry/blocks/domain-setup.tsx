"use client";

import { ChevronRightIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export type DomainEntry = { hostname: string; role?: string; verified: boolean };

export type DomainSetupProps = ComponentProps<"section"> & {
  heading?: string;
  /** The domain that is open first. */
  domain?: string;
  domains?: DomainEntry[];
  /** Where the domain should point. */
  target?: string;
  /** Proves that the domain belongs to this account. */
  verifyCode?: string;
  /** Looks the records up and says whether they are right. Leave out to hide the button. */
  onVerify?: (domain: string) => Promise<boolean>;
  onAdd?: (domain: string) => void | Promise<void>;
  onHttpsChange?: (on: boolean) => void;
};

const defaultDomains: DomainEntry[] = [
  { hostname: "docs.meridian.example", role: "Help pages", verified: false },
  { hostname: "app.meridian.example", role: "Main app", verified: true },
  { hostname: "status.meridian.example", role: "Status page", verified: true },
];

export function DomainSetup({
  heading = "Domains",
  domain,
  domains: given = defaultDomains,
  target = "edge.sable.example",
  verifyCode = "sable-verify=8f2a9c41d7e0",
  onVerify,
  onAdd,
  onHttpsChange,
  className,
  ...rest
}: DomainSetupProps) {
  const [domains, setDomains] = useState<DomainEntry[]>(() => (domain && !given.some((item) => item.hostname === domain) ? [{ hostname: domain, verified: false }, ...given] : given));
  const [open, setOpen] = useState(domain ?? domains[0]?.hostname ?? "");
  const [draft, setDraft] = useState("");
  const [draftError, setDraftError] = useState("");
  const [https, setHttps] = useState(true);
  const [busy, setBusy] = useState<"add" | "check" | null>(null);
  const [missing, setMissing] = useState("");
  const [notice, setNotice] = useState("");

  async function add() {
    const hostname = draft.trim().toLowerCase();
    if (busy) return;
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(hostname)) return setDraftError("Enter a domain, such as shop.example.com.");
    if (domains.some((item) => item.hostname === hostname)) return setDraftError("You have already added this domain.");
    setBusy("add");
    try {
      await onAdd?.(hostname);
      setDomains((prev) => [{ hostname, verified: false }, ...prev]);
      setOpen(hostname);
      setDraft("");
      setNotice(`Added ${hostname}. Next, add its records.`);
    } catch {
      setDraftError("The domain was not added. Try again in a minute.");
    } finally {
      setBusy(null);
    }
  }

  async function check(hostname: string) {
    if (!onVerify || busy) return;
    setBusy("check");
    setMissing("");
    try {
      if (!(await onVerify(hostname))) throw new Error("not found");
      setDomains((prev) => prev.map((item) => (item.hostname === hostname ? { ...item, verified: true } : item)));
      setNotice(`${hostname} is connected.`);
    } catch {
      setMissing(hostname);
    } finally {
      setBusy(null);
    }
  }

  return (
    <section data-slot="domain-setup" className={cn("mx-auto w-full max-w-4xl px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10", className)} {...rest}>
      <p role="status" className="sr-only">{notice}</p>
      <header className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 text-muted-foreground">Use your own web address in place of ours.</p>
        </div>
        <form
          method="post"
          noValidate
          className="flex w-full items-start gap-2 sm:w-84"
          onSubmit={(event) => {
            event.preventDefault();
            void add();
          }}
        >
          <Field label="New domain" error={draftError} className="min-w-0 flex-1 [&>div:first-child]:sr-only">
            <Input
              placeholder="shop.example.com"
              autoCapitalize="none"
              spellCheck={false}
              value={draft}
              onValueChange={(next) => {
                setDraft(next);
                setDraftError("");
              }}
            />
          </Field>
          <Button type="submit" loading={busy === "add"}>Add domain</Button>
        </form>
      </header>

      <Card className="mt-6">
        <ul className="divide-y divide-border">
          {domains.map((item) => {
            const shown = open === item.hostname;
            const records = [
              { type: "CNAME", name: item.hostname, value: target },
              { type: "TXT", name: `_verify.${item.hostname}`, value: verifyCode },
              { type: "CAA", name: item.hostname, value: '0 issue "letsencrypt.org"' },
            ];
            return (
              <li key={item.hostname}>
                <button
                  type="button"
                  aria-expanded={shown}
                  onClick={() => setOpen(shown ? "" : item.hostname)}
                  className="flex w-full cursor-default items-center gap-3 px-(--pad) py-3.5 text-start transition-colors outline-none hover:bg-foreground/[0.025] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                >
                  <ChevronRightIcon className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-200 rtl:-scale-x-100", shown && "rotate-90")} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{item.hostname}</span>
                    {item.role ? <span className="block text-[13px] text-muted-foreground">{item.role}</span> : null}
                  </span>
                  <Badge dot tone={item.verified ? "success" : "warning"} className="text-[13px]">{item.verified ? "Connected" : "Not connected"}</Badge>
                </button>

                {shown ? (
                  <div className="px-(--pad) pt-1 pb-5 sm:ps-12">
                    <p className="max-w-[60ch] text-pretty text-muted-foreground">
                      {item.verified ? "Visitors reach you here over a secure connection. Keep these records in place." : "Add these records where you bought the domain. It can take 15 minutes before we see them."}
                    </p>
                    <div aria-hidden className="mt-5 hidden grid-cols-[4rem_minmax(0,1fr)_minmax(0,1fr)] gap-x-4 border-b border-border pb-2 text-xs font-medium text-muted-foreground sm:grid">
                      <span>Type</span>
                      <span>Name</span>
                      <span>Value</span>
                    </div>
                    <ul className="divide-y divide-border max-sm:mt-3">
                      {records.map((record) => (
                        <li key={record.type} className="grid gap-x-4 py-2 font-mono text-xs max-sm:py-3 sm:grid-cols-[4rem_minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
                          <span>{record.type}</span>
                          {[["name", record.name], ["value", record.value]].map(([part, text = ""]) => (
                            <span key={part} className="flex min-w-0 items-center justify-between gap-2 text-muted-foreground sm:justify-start sm:text-foreground">
                              <span className="min-w-0">{text}</span>
                              <CopyButton value={text} aria-label={`Copy ${record.type} ${part}`} />
                            </span>
                          ))}
                        </li>
                      ))}
                    </ul>
                    {item.verified || !onVerify ? null : (
                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                        <Button variant="outline" loading={busy === "check"} onClick={() => void check(item.hostname)}>Check now</Button>
                        {missing === item.hostname ? <p role="alert" className="min-w-0 flex-1 text-[13px] text-destructive">We cannot see the records yet. Compare them with the list above, then check again.</p> : null}
                      </div>
                    )}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </Card>

      <div className="mt-8 flex items-center justify-between gap-6 px-5">
        <div>
          <h2 className="font-medium">Always use a secure connection</h2>
          <p className="mt-0.5 text-[13px] text-pretty text-muted-foreground">Visitors who type http:// are sent to https:// on every domain.</p>
        </div>
        <Switch
          aria-label="Always use a secure connection"
          checked={https}
          onCheckedChange={(on) => {
            setHttps(on);
            onHttpsChange?.(on);
          }}
        />
      </div>
    </section>
  );
}
