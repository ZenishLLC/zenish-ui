"use client";

import { CheckIcon, PlusIcon, SearchIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Input, InputGroup } from "@/components/ui/input";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type WorkspaceOption = { name: string; plan: string; members: number; role: string };
export type WorkspaceInvite = { name: string; invitedBy: string; role: string; members: number };

export type WorkspaceSwitcherProps = Omit<ComponentProps<"section">, "value" | "defaultValue"> & {
  heading?: string;
  accountEmail?: string;
  workspaces?: (string | WorkspaceOption)[];
  invites?: WorkspaceInvite[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
  /** Creates the workspace. Leave out to hide the button. */
  onCreate?: (name: string) => void | Promise<void>;
  /** Answers an invitation. Leave out to show invitations without buttons. */
  onInvite?: (invite: WorkspaceInvite, accepted: boolean) => void | Promise<void>;
};

const defaultWorkspaces: WorkspaceOption[] = [
  { name: "Northwind", plan: "Enterprise", members: 38, role: "Owner" },
  { name: "Alder Systems", plan: "Scale", members: 14, role: "Admin" },
  { name: "Harborline", plan: "Scale", members: 22, role: "Member" },
  { name: "Solstice Studio", plan: "Starter", members: 6, role: "Admin" },
  { name: "Kestrel Test", plan: "Free", members: 3, role: "Owner" },
];
const defaultInvites: WorkspaceInvite[] = [{ name: "Redwood Supply", invitedBy: "Elena Vasquez", role: "Editor", members: 11 }];
const columns = "sm:grid-cols-[minmax(0,1fr)_6rem_4rem_1.25rem]";

export function WorkspaceSwitcher({
  heading = "Choose a workspace",
  accountEmail = "maya@northwind.example",
  workspaces = defaultWorkspaces,
  invites: invited = defaultInvites,
  value,
  defaultValue,
  onValueChange,
  onCreate,
  onInvite,
  className,
  ...rest
}: WorkspaceSwitcherProps) {
  const [list, setList] = useState<WorkspaceOption[]>(() => workspaces.map((item) => (typeof item === "string" ? { name: item, plan: "Scale", members: 1, role: "Member" } : item)));
  const [invites, setInvites] = useState(invited);
  const [current, change] = useAgentValue(value, defaultValue ?? list[0]?.name ?? "", onValueChange);
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const matches = list.filter((item) => `${item.name} ${item.plan} ${item.role}`.toLowerCase().includes(query.trim().toLowerCase()));

  async function create() {
    const name = newName.trim();
    if (!name || busy) return;
    setBusy("create");
    setError("");
    try {
      await onCreate?.(name);
      setList((prev) => [{ name, plan: "Free", members: 1, role: "Owner" }, ...prev]);
      change(name);
      setNewName("");
      setCreating(false);
      setNotice(`Created ${name}.`);
    } catch {
      setError("The workspace was not created. Try again in a minute.");
    } finally {
      setBusy("");
    }
  }

  async function answer(invite: WorkspaceInvite, accepted: boolean) {
    if (busy) return;
    setBusy(`${invite.name}-${accepted}`);
    setError("");
    try {
      await onInvite?.(invite, accepted);
      setInvites((prev) => prev.filter((item) => item.name !== invite.name));
      if (accepted) {
        setList((prev) => [...prev, { name: invite.name, plan: "Scale", members: invite.members + 1, role: invite.role }]);
        change(invite.name);
      }
      setNotice(accepted ? `Joined ${invite.name}.` : `Declined the invitation to ${invite.name}.`);
    } catch {
      setError(`Your answer to ${invite.name} was not saved. Try again.`);
    } finally {
      setBusy("");
    }
  }

  return (
    <section data-slot="workspace-switcher" className={cn("grid min-h-dvh w-full place-items-center px-4 py-10 text-sm [overflow-wrap:anywhere] sm:px-6", className)} {...rest}>
      <p role="status" className="sr-only">{notice}</p>
      <div className="w-full max-w-xl">
        <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
        <p className="mt-1 text-muted-foreground">You are signed in as {accountEmail}</p>

        <div className="mt-6 flex gap-2.5">
          <InputGroup leading={<SearchIcon />} className="min-w-0 flex-1">
            <Input type="search" aria-label="Find a workspace" placeholder="Find a workspace" value={query} onValueChange={setQuery} />
          </InputGroup>
          {onCreate ? (
            <Dialog
              open={creating}
              onOpenChange={(open) => {
                setCreating(open);
                setError("");
              }}
            >
              <DialogTrigger render={<Button variant="outline" />}>
                <PlusIcon /> New workspace
              </DialogTrigger>
              <DialogContent className="max-w-sm">
                <form
                  method="post"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void create();
                  }}
                >
                  <DialogHeader>
                    <DialogTitle>New workspace</DialogTitle>
                    <DialogDescription>It gets its own members, files and bill.</DialogDescription>
                  </DialogHeader>
                  <DialogBody>
                    <Field label="Workspace name" error={error}>
                      <Input autoFocus required placeholder="Birchwood Labs" value={newName} onValueChange={setNewName} />
                    </Field>
                  </DialogBody>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setCreating(false)}>Cancel</Button>
                    <Button type="submit" loading={busy === "create"} disabled={!newName.trim()}>Create workspace</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          ) : null}
        </div>

        <Card className="mt-4 overflow-hidden">
          {matches.length ? (
            <>
              <div aria-hidden className={cn("hidden gap-x-4 border-b border-border px-(--pad) py-2.5 text-xs font-medium text-muted-foreground sm:grid", columns)}>
                <span>Workspace</span>
                <span>Your role</span>
                <span className="text-end">People</span>
              </div>
              <ul className="divide-y divide-border">
                {matches.map((item) => {
                  const active = item.name === current;
                  return (
                    <li key={item.name}>
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          change(item.name);
                          setNotice(`Switched to ${item.name}.`);
                        }}
                        className={cn(
                          "grid w-full cursor-default grid-cols-[minmax(0,1fr)_auto_1.25rem] items-center gap-x-4 px-(--pad) py-3 text-start transition-colors outline-none hover:bg-foreground/[0.03] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                          columns,
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <Avatar name={item.name} shape="square" aria-hidden />
                          <span className="min-w-0">
                            <span className="block truncate font-medium">{item.name}</span>
                            <span className="block text-[13px] text-muted-foreground">{item.plan}</span>
                          </span>
                        </span>
                        <span className="text-[13px] text-muted-foreground">{item.role}</span>
                        <span className="text-end text-[13px] text-muted-foreground tabular-nums max-sm:hidden">{item.members}<span className="sr-only"> people</span></span>
                        <CheckIcon className={cn("size-4 justify-self-end", !active && "invisible")} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <EmptyState title="No workspace by that name" description="Check the spelling, or ask a teammate to invite you." />
          )}
        </Card>

        {invites.length ? (
          <section className="mt-8" aria-label="Invitations">
            <h2 className="mb-2.5 font-medium">Invitations</h2>
            <Card>
              <ul className="divide-y divide-border">
                {invites.map((invite) => (
                  <li key={invite.name} className="flex flex-wrap items-center justify-between gap-3 px-(--pad) py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar name={invite.name} shape="square" />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{invite.name}</p>
                        <p className="text-[13px] text-muted-foreground">{invite.invitedBy} invited you as {invite.role.toLowerCase()}</p>
                      </div>
                    </div>
                    {onInvite ? (
                      <div className="flex gap-1.5 max-sm:flex-row-reverse max-sm:ps-11">
                        <Button variant="ghost" size="sm" loading={busy === `${invite.name}-false`} aria-label={`Decline ${invite.name}`} onClick={() => void answer(invite, false)}>Decline</Button>
                        <Button variant="outline" size="sm" loading={busy === `${invite.name}-true`} aria-label={`Join ${invite.name}`} onClick={() => void answer(invite, true)}>Join</Button>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            </Card>
          </section>
        ) : null}
        {error && !creating ? <p role="alert" className="mt-3 text-[13px] text-destructive">{error}</p> : null}
      </div>
    </section>
  );
}
