"use client";

import { LaptopIcon, MonitorIcon, SmartphoneIcon, TabletIcon, TerminalIcon } from "lucide-react";
import { type ComponentProps, type ReactNode, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type SessionDeviceKind = "laptop" | "desktop" | "phone" | "tablet" | "cli";
export type SecuritySession = {
  id: string;
  device: string;
  client: string;
  location: string;
  ip?: string;
  lastActive: string;
  kind: SessionDeviceKind;
  authMethod?: string;
};
export type SignInEvent = { id: string; time: string; event: string; location: string; ip?: string; outcome: "Allowed" | "Blocked" };

export type SecuritySessionsProps = Omit<ComponentProps<"section">, "value" | "defaultValue"> & {
  heading?: string;
  /** The browser in use now. */
  device?: string;
  deviceDetail?: string;
  deviceLocation?: string;
  /** Ends these sessions on your server. Throw when it fails. Without it, there are no sign-out buttons. */
  onSignOut?: (ids: string[]) => Promise<void>;
  /** How this account is protected, such as passkeys and two-factor sign-in. */
  facts?: { label: string; value: string }[];
  history?: SignInEvent[];
  /** Full records, or short [device, location] pairs. */
  value?: (SecuritySession | [string, string])[];
  defaultValue?: (SecuritySession | [string, string])[];
  onValueChange?: (next: (SecuritySession | [string, string])[]) => void;
};

const defaultSessions: SecuritySession[] = [
  { id: "s1", device: "Work laptop", client: "Firefox on macOS", location: "Vancouver", ip: "198.51.100.24", lastActive: "18 min ago", kind: "laptop", authMethod: "Passkey" },
  { id: "s2", device: "Pixel 9", client: "Android app", location: "Seattle", ip: "198.51.100.89", lastActive: "2 hours ago", kind: "phone", authMethod: "Passkey" },
  { id: "s3", device: "Studio iPad", client: "Safari on iPadOS", location: "Vancouver", ip: "198.51.100.24", lastActive: "Yesterday", kind: "tablet", authMethod: "Code from app" },
  { id: "s4", device: "Home desktop", client: "Chrome on Windows", location: "Burnaby", ip: "198.51.100.112", lastActive: "4 days ago", kind: "desktop", authMethod: "Password" },
];
const defaultHistory: SignInEvent[] = [
  { id: "h1", time: "Today, 9:14 AM", event: "Signed in with a passkey", location: "Vancouver", ip: "198.51.100.24", outcome: "Allowed" },
  { id: "h2", time: "Yesterday, 6:42 PM", event: "Downloaded recovery codes", location: "Vancouver", ip: "198.51.100.24", outcome: "Allowed" },
  { id: "h3", time: "May 11, 10:19 PM", event: "Tried to sign in with a password", location: "Frankfurt", ip: "192.0.2.155", outcome: "Blocked" },
  { id: "h4", time: "May 10, 8:55 AM", event: "Signed in with a code", location: "Seattle", ip: "198.51.100.89", outcome: "Allowed" },
];
const icons = { laptop: LaptopIcon, desktop: MonitorIcon, phone: SmartphoneIcon, tablet: TabletIcon, cli: TerminalIcon };
const deviceColumns = "md:grid-cols-[minmax(0,1fr)_8rem_8rem_7rem_4.5rem]";
const historyColumns = "md:grid-cols-[minmax(0,1fr)_8rem_16rem_4.5rem]";

function Row({ kind, name, detail, location, ip, method, active, action }: { kind: SessionDeviceKind; name: string; detail: string; location?: string; ip?: string; method?: string; active: ReactNode; action?: ReactNode }) {
  const Icon = icons[kind];
  return (
    <li className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-(--pad) py-3", deviceColumns)}>
      <div className="flex min-w-0 items-center gap-3.5">
        <Icon className="size-5 shrink-0 stroke-[1.5] text-muted-foreground" aria-hidden />
        <div className="min-w-0">
          <p className="truncate font-medium">{name}</p>
          <p className="text-[13px] text-muted-foreground">{detail}</p>
          <p className="text-[13px] text-muted-foreground md:hidden">{active}{location ? <> in {location}</> : null}</p>
        </div>
      </div>
      <span className="text-[13px] text-muted-foreground max-md:hidden" title={ip ? `IP address ${ip}` : undefined}>{location}</span>
      <span className="text-[13px] text-muted-foreground max-md:hidden">{method}</span>
      <span className="text-[13px] text-muted-foreground tabular-nums max-md:hidden">{active}</span>
      <span className="justify-self-end">{action}</span>
    </li>
  );
}

export function SecuritySessions({
  heading = "Where you are signed in",
  device = "This browser",
  deviceDetail = "Chrome on macOS",
  deviceLocation = "Vancouver",
  onSignOut,
  facts = [],
  history = defaultHistory,
  value,
  defaultValue = defaultSessions,
  onValueChange,
  className,
  ...rest
}: SecuritySessionsProps) {
  const [raw, change] = useAgentValue(value, defaultValue, onValueChange);
  const [notice, setNotice] = useState("");
  const [failure, setFailure] = useState("");
  const idOf = (entry: SecuritySession | [string, string]) => (Array.isArray(entry) ? entry.join() : entry.id);
  const sessions = raw.map((entry): SecuritySession => (Array.isArray(entry) ? { id: idOf(entry), device: entry[0], client: "Browser", location: entry[1], lastActive: "Signed in", kind: "desktop" } : entry));

  async function signOut(ids: string[], done: string) {
    setFailure("");
    try {
      await onSignOut?.(ids);
    } catch (reason) {
      setFailure("Nothing was signed out. Check your connection and try again.");
      throw reason;
    }
    change(raw.filter((entry) => !ids.includes(idOf(entry))));
    setNotice(done);
  }

  return (
    <section data-slot="security-sessions" className={cn("mx-auto w-full max-w-5xl px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10", className)} {...rest}>
      <p role="status" className="sr-only">{notice}</p>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 text-muted-foreground">Sign out anything you do not recognize, then change your password.</p>
        </div>
        {onSignOut && sessions.length ? (
          <AlertDialog
            title="Sign out everywhere else?"
            description={`This ends ${sessions.length} other ${sessions.length === 1 ? "session" : "sessions"}. You stay signed in here.`}
            confirmLabel="Sign out all"
            tone="destructive"
            trigger={<Button variant="outline">Sign out everywhere else</Button>}
            onConfirm={() => signOut(sessions.map((session) => session.id), "Signed out everywhere else.")}
          />
        ) : null}
      </header>
      {failure ? <Alert tone="destructive" className="mt-5" title={failure} /> : null}

      <Card className="mt-6">
        <div aria-hidden className={cn("hidden gap-x-4 border-b border-border px-(--pad) py-2.5 text-xs font-medium text-muted-foreground md:grid", deviceColumns)}>
          <span>Device</span>
          <span>Place</span>
          <span>Signed in with</span>
          <span>Last active</span>
        </div>
        <ul className="divide-y divide-border">
          <Row kind="laptop" name={device} detail={deviceDetail} location={deviceLocation} method="Passkey" active={<Badge dot tone="success" className="text-[13px]">Now</Badge>} />
          {sessions.map((session) => (
            <Row
              key={session.id}
              kind={session.kind}
              name={session.device}
              detail={session.client}
              location={session.location}
              ip={session.ip}
              method={session.authMethod}
              active={session.lastActive}
              action={
                onSignOut ? (
                  <AlertDialog
                    title={`Sign out ${session.device}?`}
                    description="Whoever uses it will have to sign in again."
                    confirmLabel="Sign out"
                    tone="destructive"
                    trigger={<Button variant="outline" size="sm" aria-label={`Sign out ${session.device}`}>Sign out</Button>}
                    onConfirm={() => signOut([session.id], `Signed out ${session.device}.`)}
                  />
                ) : null
              }
            />
          ))}
        </ul>
      </Card>

      <div className="mt-9 mb-3 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
        <h2 className="text-base font-medium">Recent activity</h2>
        {facts.length ? (
          <dl className="flex flex-wrap gap-x-6 text-[13px]">
            {facts.map((fact) => (
              <div key={fact.label} className="flex gap-1.5">
                <dt className="text-muted-foreground">{fact.label}</dt>
                <dd className="font-medium tabular-nums">{fact.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
      <Card>
        <ul className="divide-y divide-border">
          {history.map((item) => (
            <li key={item.id} className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-(--pad) py-3", historyColumns)}>
              <div>
                <p>{item.event}</p>
                <p className="text-[13px] text-muted-foreground md:hidden">{item.time} in {item.location}</p>
              </div>
              <span className="text-[13px] text-muted-foreground max-md:hidden" title={item.ip ? `IP address ${item.ip}` : undefined}>{item.location}</span>
              <span className="text-[13px] text-muted-foreground tabular-nums max-md:hidden">{item.time}</span>
              <span className="justify-self-end">{item.outcome === "Blocked" ? <Badge dot tone="destructive">Blocked</Badge> : <span className="sr-only">Allowed</span>}</span>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}
