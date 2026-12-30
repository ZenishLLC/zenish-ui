"use client";

import { KeyRoundIcon, LaptopIcon, LogOutIcon, MonitorIcon, ShieldCheckIcon, SmartphoneIcon, TabletIcon, TerminalIcon } from "lucide-react";
import { type ComponentProps, useMemo, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Stat } from "@/components/ui/stat";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type SessionDeviceKind = "laptop" | "desktop" | "phone" | "tablet" | "cli";
export type SecuritySession = {
  id: string;
  device: string;
  client: string;
  location: string;
  ip: string;
  lastActive: string;
  kind: SessionDeviceKind;
  authMethod: string;
};

export type SignInEvent = { id: string; time: string; event: string; location: string; ip: string; outcome: "Allowed" | "Blocked" };

export type SecuritySessionsProps = Omit<
  ComponentProps<"section">,
  "heading" | "device" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  /** The browser in use now. */
  device?: string;
  deviceDetail?: string;
  /** Ends these sessions on your server. Throw when it fails. Without it, there are no sign-out buttons. */
  onSignOut?: (ids: string[]) => Promise<void>;
  /** Shown beside the session count. */
  facts?: { label: string; value: string }[];
  history?: SignInEvent[];
  /** Supports rich session records or legacy [device, location] tuples. */
  value?: (SecuritySession | [string, string])[];
  defaultValue?: (SecuritySession | [string, string])[];
  onValueChange?: (next: (SecuritySession | [string, string])[]) => void;
};

const defaultSessions: SecuritySession[] = [
  { id: "s1", device: "Workstation Pro 16", client: "Firefox 134 · macOS", location: "Vancouver, CA", ip: "198.51.100.24", lastActive: "18 min ago", kind: "laptop", authMethod: "Passkey" },
  { id: "s2", device: "Pixel 9", client: "Linden Mobile App · Android", location: "Seattle, US", ip: "198.51.100.89", lastActive: "2 hours ago", kind: "phone", authMethod: "Passkey" },
  { id: "s3", device: "Studio iPad", client: "Safari · iPadOS", location: "Vancouver, CA", ip: "198.51.100.24", lastActive: "Yesterday", kind: "tablet", authMethod: "Authenticator" },
  { id: "s4", device: "Linden CLI", client: "linden-cli 2.8.1 · Linux", location: "Portland, US", ip: "203.0.113.42", lastActive: "2 days ago", kind: "cli", authMethod: "OAuth device" },
  { id: "s5", device: "Home desktop", client: "Chrome 132 · Windows", location: "Burnaby, CA", ip: "198.51.100.112", lastActive: "4 days ago", kind: "desktop", authMethod: "Password + 2FA" },
];

const defaultHistory: SignInEvent[] = [
  { id: "h1", time: "Today, 09:14", event: "Signed in with Passkey", location: "Vancouver, CA", ip: "198.51.100.24", outcome: "Allowed" },
  { id: "h2", time: "Yesterday, 18:42", event: "OAuth token refreshed", location: "Portland, US", ip: "203.0.113.42", outcome: "Allowed" },
  { id: "h3", time: "May 11, 22:19", event: "Unrecognized location sign-in attempt", location: "Frankfurt, DE", ip: "192.0.2.155", outcome: "Blocked" },
  { id: "h4", time: "May 10, 08:55", event: "Signed in with Authenticator", location: "Seattle, US", ip: "198.51.100.89", outcome: "Allowed" },
  { id: "h5", time: "May 8, 14:11", event: "Recovery codes downloaded", location: "Vancouver, CA", ip: "198.51.100.24", outcome: "Allowed" },
];

const icons: Record<SessionDeviceKind, typeof LaptopIcon> = {
  laptop: LaptopIcon,
  desktop: MonitorIcon,
  phone: SmartphoneIcon,
  tablet: TabletIcon,
  cli: TerminalIcon,
};

export function SecuritySessions({
  heading = "Security and sessions",
  device = "This browser · Chrome on macOS · Vancouver, CA",
  deviceDetail = "IP 198.51.100.24 · Signed in with a passkey · Active now",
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

  const sessions = useMemo<SecuritySession[]>(
    () =>
      raw.map((entry, idx) =>
        Array.isArray(entry)
          ? { id: `legacy-${idx}`, device: entry[0], client: "Browser session", location: entry[1], ip: "198.51.100.10", lastActive: "Active", kind: "desktop", authMethod: "Password" }
          : entry,
      ),
    [raw],
  );

  async function signOut(ids: string[], done: string) {
    setFailure("");
    try {
      await onSignOut?.(ids);
    } catch (reason) {
      setFailure("Nothing was signed out. Check your connection and try again.");
      throw reason;
    }
    change(raw.filter((entry, idx) => !ids.includes(Array.isArray(entry) ? `legacy-${idx}` : entry.id)));
    setNotice(done);
  }

  return (
    <section
      data-slot="security-sessions"
      className={cn("mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <p role="status" className="sr-only">
        {notice}
      </p>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 text-muted-foreground">Review signed-in devices, active CLI tokens and recent authentication activity.</p>
        </div>
        {onSignOut ? <AlertDialog
          title="Sign out all other devices?"
          description={`This ends ${sessions.length} other active sessions immediately. Your current browser remains signed in.`}
          confirmLabel="Sign out others"
          tone="destructive"
          trigger={
            <Button variant="outline" disabled={sessions.length === 0}>
              <LogOutIcon /> Sign out all other sessions
            </Button>
          }
          onConfirm={() => signOut(sessions.map((session) => session.id), "Signed out of all other sessions.")}
        /> : null}
      </header>

      {failure ? <Alert tone="destructive" title={failure} /> : null}

      <div className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-3">
        <Card className="p-4"><Stat label="Active sessions" value={String(sessions.length + 1)} /></Card>
        {facts.map((fact) => (
          <Card key={fact.label} className="p-4"><Stat label={fact.label} value={fact.value} /></Card>
        ))}
      </div>

      {/* Active sessions */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Signed-in devices</CardTitle>
          <CardDescription>End any session you do not recognize.</CardDescription>
        </CardHeader>
        <ul className="divide-y divide-border border-t border-border">
          {/* Current device */}
          <li className="flex flex-wrap items-center gap-3.5 bg-brand/4 px-4 py-4 sm:px-5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand/12 text-brand">
              <LaptopIcon className="size-4" aria-hidden />
            </span>
            <div className="min-w-48 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{device}</span>
                <Badge tone="success" dot>Current session</Badge>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{deviceDetail}</p>
            </div>
          </li>

          {sessions.length ? (
            sessions.map((session) => {
              const Icon = icons[session.kind];
              return (
                <li key={session.id} className="flex flex-wrap items-center gap-3.5 px-4 py-4 sm:px-5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tray text-muted-foreground">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-48 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{session.device}</span>
                      <Badge tone="outline" size="sm">
                        <KeyRoundIcon className="size-3" aria-hidden /> {session.authMethod}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {session.client} · {session.location} · <span className="font-mono">{session.ip}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground tabular-nums">{session.lastActive}</span>
                    {onSignOut ? <AlertDialog
                      title={`Sign out of ${session.device}?`}
                      description="That device will need to authenticate again to access this workspace."
                      confirmLabel="Sign out"
                      tone="destructive"
                      trigger={
                        <Button variant="outline" size="sm" aria-label={`Sign out ${session.device}`}>
                          Sign out
                        </Button>
                      }
                      onConfirm={() => signOut([session.id], `Signed out of ${session.device}.`)}
                    /> : null}
                  </div>
                </li>
              );
            })
          ) : (
            <li>
              <EmptyState
                className="py-10"
                icon={<ShieldCheckIcon />}
                title="No other active sessions"
                description="Only this browser is currently signed in."
              />
            </li>
          )}
        </ul>
      </Card>

      {/* Sign-in audit log */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Recent sign-in activity</CardTitle>
          <CardDescription>Last 30 days of authentication and security events.</CardDescription>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Event</TableHead>
              <TableHead className="hidden sm:table-cell">Location</TableHead>
              <TableHead className="hidden md:table-cell">IP address</TableHead>
              <TableHead className="hidden sm:table-cell">Time</TableHead>
              <TableHead className="text-end">Outcome</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {history.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="whitespace-normal font-medium">
                  {row.event}
                  <span className="block text-xs font-normal text-muted-foreground sm:hidden">
                    {row.location} · {row.time}
                  </span>
                </TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">{row.location}</TableCell>
                <TableCell className="hidden font-mono text-xs text-muted-foreground md:table-cell">{row.ip}</TableCell>
                <TableCell className="hidden text-xs text-muted-foreground tabular-nums sm:table-cell">{row.time}</TableCell>
                <TableCell className="text-end">
                  <Badge tone={row.outcome === "Allowed" ? "success" : "destructive"} dot>
                    {row.outcome}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </section>
  );
}
