"use client";

import { CheckIcon, PlusIcon, SearchIcon, UsersIcon } from "lucide-react";
import { type ComponentProps, useMemo, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Input, InputGroup } from "@/components/ui/input";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type WorkspaceOption = {
  name: string;
  plan: string;
  members: number;
  role: string;
  region: string;
};

export type WorkspaceSwitcherProps = Omit<
  ComponentProps<"section">,
  "heading" | "workspaces" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  accountEmail?: string;
  workspaces?: (string | WorkspaceOption)[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};

const defaultWorkspaces: WorkspaceOption[] = [
  { name: "Northwind Core", plan: "Enterprise", members: 38, role: "Owner", region: "us-west" },
  { name: "Alder Systems", plan: "Scale", members: 14, role: "Admin", region: "us-west" },
  { name: "Harborline Ops", plan: "Scale", members: 22, role: "Member", region: "eu-central" },
  { name: "Solstice Studio", plan: "Starter", members: 6, role: "Admin", region: "us-west" },
  { name: "Kestrel Sandbox", plan: "Free", members: 3, role: "Owner", region: "us-east" },
];

const initialInvites = [
  { name: "Redwood Supply", invitedBy: "Elena Vasquez", role: "Editor", members: 11 },
];

export function WorkspaceSwitcher({
  heading = "Choose a workspace",
  accountEmail = "maya@northwind.example",
  workspaces: provided = defaultWorkspaces,
  value,
  defaultValue,
  onValueChange,
  className,
  ...rest
}: WorkspaceSwitcherProps) {
  const initialList = useMemo<WorkspaceOption[]>(
    () =>
      provided.map((w) =>
        typeof w === "string" ? { name: w, plan: "Scale", members: 8, role: "Member", region: "us-west" } : w,
      ),
    [provided],
  );

  const [list, setList] = useState<WorkspaceOption[]>(initialList);
  const [invites, setInvites] = useState(initialInvites);
  const [current, change] = useAgentValue(value, defaultValue ?? initialList[0]?.name ?? "", onValueChange);
  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [notice, setNotice] = useState("");

  const matches = list.filter((w) => `${w.name} ${w.plan} ${w.role}`.toLowerCase().includes(query.trim().toLowerCase()));

  function acceptInvite(inv: (typeof initialInvites)[number]) {
    setList((prev) => [...prev, { name: inv.name, plan: "Scale", members: inv.members + 1, role: inv.role, region: "us-west" }]);
    setInvites((prev) => prev.filter((item) => item.name !== inv.name));
    change(inv.name);
    setNotice(`Joined ${inv.name}.`);
  }

  function createWorkspace() {
    const clean = newName.trim();
    if (!clean) return;
    setList((prev) => [{ name: clean, plan: "Starter", members: 1, role: "Owner", region: "us-west" }, ...prev]);
    change(clean);
    setNewName("");
    setCreateOpen(false);
    setNotice(`Created workspace ${clean}.`);
  }

  return (
    <section
      data-slot="workspace-switcher"
      className={cn(
        "flex min-h-dvh w-full items-center justify-center bg-tray/55 px-4 py-10 text-sm [overflow-wrap:anywhere] sm:px-6",
        className,
      )}
      {...rest}
    >
      <p role="status" className="sr-only">{notice}</p>

      <div className="flex w-full max-w-xl flex-col gap-4">
        <Card className="overflow-hidden">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div>
              <h1 className="text-lg font-medium tracking-tight">{heading}</h1>
              <p className="mt-0.5 text-xs text-muted-foreground">Signed in as {accountEmail}</p>
            </div>
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger render={<Button size="sm" variant="outline" />}>
                <PlusIcon /> New workspace
              </DialogTrigger>
              <DialogContent className="max-w-sm">
                <form
                  method="post"
                  onSubmit={(event) => {
                    event.preventDefault();
                    createWorkspace();
                  }}
                >
                  <DialogHeader>
                    <DialogTitle>New workspace</DialogTitle>
                    <DialogDescription>Create a separate billing and permissions boundary.</DialogDescription>
                  </DialogHeader>
                  <DialogBody>
                    <Field label="Workspace name">
                      <Input autoFocus required placeholder="Birchwood Labs" value={newName} onValueChange={setNewName} />
                    </Field>
                  </DialogBody>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
                    <Button type="submit" disabled={!newName.trim()}>Create</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </header>

          <div className="border-b border-border bg-tray/40 px-5 py-3">
            <InputGroup leading={<SearchIcon />}>
              <Input
                type="search"
                aria-label="Find workspace"
                placeholder="Search workspaces by name or role"
                value={query}
                onValueChange={setQuery}
              />
            </InputGroup>
          </div>

          {matches.length ? (
            <ul className="divide-y divide-border">
              {matches.map((w) => {
                const active = w.name === current;
                return (
                  <li key={w.name}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        change(w.name);
                        setNotice(`Switched to ${w.name}.`);
                      }}
                      className={cn(
                        "flex w-full items-center gap-3.5 px-5 py-3.5 text-start transition-colors outline-none focus-visible:bg-accent",
                        active ? "bg-brand/6" : "hover:bg-accent/60",
                      )}
                    >
                      <Avatar name={w.name} size="md" shape="square" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate font-medium">{w.name}</span>
                          <Badge tone="outline" size="sm">{w.plan}</Badge>
                        </div>
                        <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <UsersIcon className="size-3" aria-hidden /> {w.members}
                          </span>
                          <span>·</span>
                          <span>{w.role}</span>
                          <span>·</span>
                          <span className="font-mono">{w.region}</span>
                        </p>
                      </div>
                      {active ? (
                        <Badge tone="brand">
                          <CheckIcon className="size-3" aria-hidden /> Active
                        </Badge>
                      ) : (
                        <span className="text-xs font-medium text-muted-foreground">Open</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState className="py-12" icon={<SearchIcon />} title="No matching workspaces" description="Try a shorter search term." />
          )}
        </Card>

        {/* Pending workspace invitations */}
        {invites.length ? (
          <Card className="overflow-hidden">
            <div className="border-b border-border bg-tray/60 px-5 py-2 text-xs font-medium text-muted-foreground">
              Pending invitations
            </div>
            <ul className="divide-y divide-border">
              {invites.map((inv) => (
                <li key={inv.name} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={inv.name} size="sm" shape="square" />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{inv.name}</p>
                      <p className="text-xs text-muted-foreground">Invited by {inv.invitedBy} as {inv.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button size="xs" onClick={() => acceptInvite(inv)}>Accept</Button>
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => {
                        setInvites((prev) => prev.filter((i) => i.name !== inv.name));
                        setNotice(`Declined invite to ${inv.name}.`);
                      }}
                    >
                      Decline
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}
      </div>
    </section>
  );
}
