"use client";

import { ChevronDownIcon, MoreHorizontalIcon, SearchIcon, Trash2Icon, UserPlusIcon } from "lucide-react";
import { type ComponentProps, useMemo, useState } from "react";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Input, InputGroup } from "@/components/ui/input";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type TeamMember = {
  name?: string;
  email: string;
  role: string;
  team?: string;
  lastActive?: string;
  twoFactor?: boolean;
  pending?: boolean;
  invitedBy?: string;
  sentAt?: string;
};

export type TeamMembersProps = Omit<
  ComponentProps<"section">,
  "heading" | "roles" | "seatLimit" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  workspace?: string;
  roles?: string[];
  seatLimit?: number;
  value?: TeamMember[];
  defaultValue?: TeamMember[];
  onValueChange?: (next: TeamMember[]) => void;
};

const defaultRoles = ["Owner", "Admin", "Editor", "Viewer"];
const defaultMembers: TeamMember[] = [
  { name: "Nadia Alverez", email: "nadia@cinderanalytics.example", role: "Owner", team: "Executive", lastActive: "Active now", twoFactor: true },
  { name: "Kenji Takahashi", email: "kenji@cinderanalytics.example", role: "Admin", team: "Platform", lastActive: "8 min ago", twoFactor: true },
  { name: "Sonia Patel", email: "sonia@cinderanalytics.example", role: "Admin", team: "Data Eng", lastActive: "34 min ago", twoFactor: true },
  { name: "Tomasz Zielinski", email: "tomasz@cinderanalytics.example", role: "Editor", team: "Product", lastActive: "2 hours ago", twoFactor: true },
  { name: "Clara Lindqvist", email: "clara@cinderanalytics.example", role: "Editor", team: "Design", lastActive: "4 hours ago", twoFactor: false },
  { name: "Marcus Grant", email: "marcus@cinderanalytics.example", role: "Editor", team: "Analytics", lastActive: "Yesterday", twoFactor: true },
  { name: "Amina Diallo", email: "amina@cinderanalytics.example", role: "Viewer", team: "Finance", lastActive: "2 days ago", twoFactor: true },
  { name: "Owen Gallagher", email: "owen@cinderanalytics.example", role: "Viewer", team: "Support", lastActive: "5 days ago", twoFactor: false },
  { email: "rachel.kim@cinderanalytics.example", role: "Editor", pending: true, invitedBy: "Kenji Takahashi", sentAt: "Yesterday" },
  { email: "lucas.mora@cinderanalytics.example", role: "Viewer", pending: true, invitedBy: "Nadia Alverez", sentAt: "3 days ago" },
];

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function TeamMembers({
  heading = "Team members",
  workspace = "Cinder Analytics",
  roles = defaultRoles,
  seatLimit = 12,
  value,
  defaultValue = defaultMembers,
  onValueChange,
  className,
  ...rest
}: TeamMembersProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [view, setView] = useState<"active" | "pending">("active");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteText, setInviteText] = useState("");
  const [inviteRole, setInviteRole] = useState("Editor");
  const [inviteError, setInviteError] = useState("");
  const [removing, setRemoving] = useState<TeamMember | null>(null);
  const [notice, setNotice] = useState("");

  const activeMembers = useMemo(() => current.filter((m) => !m.pending), [current]);
  const pendingInvites = useMemo(() => current.filter((m) => m.pending), [current]);
  const seatsUsed = activeMembers.length + pendingInvites.length;

  const shown = useMemo(() => {
    const source = view === "active" ? activeMembers : pendingInvites;
    const q = query.trim().toLowerCase();
    return source.filter((m) => {
      if (roleFilter !== "all" && m.role !== roleFilter) return false;
      if (!q) return true;
      return `${m.name ?? ""} ${m.email} ${m.team ?? ""} ${m.role}`.toLowerCase().includes(q);
    });
  }, [view, activeMembers, pendingInvites, query, roleFilter]);

  function submitInvites() {
    const entries = inviteText
      .split(/[\n,;]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (!entries.length) {
      setInviteError("Enter at least one email address.");
      return;
    }
    const invalid = entries.find((e) => !emailRe.test(e));
    if (invalid) {
      setInviteError(`“${invalid}” is not a valid email address.`);
      return;
    }
    const unique = Array.from(new Set(entries));
    const existing = unique.filter((e) => current.some((m) => m.email.toLowerCase() === e));
    if (existing.length) {
      setInviteError(`${existing[0]} is already on the team or invited.`);
      return;
    }
    if (seatsUsed + unique.length > seatLimit) {
      setInviteError(`Adding ${unique.length} seats exceeds your ${seatLimit}-seat plan limit.`);
      return;
    }
    const added: TeamMember[] = unique.map((email) => ({
      email,
      role: inviteRole,
      pending: true,
      invitedBy: "You",
      sentAt: "Sent just now",
    }));
    change([...current, ...added]);
    setInviteText("");
    setInviteError("");
    setInviteOpen(false);
    setView("pending");
    setNotice(`Sent ${added.length} ${added.length === 1 ? "invitation" : "invitations"}.`);
  }

  function setRole(email: string, role: string) {
    change(current.map((m) => (m.email === email ? { ...m, role } : m)));
    setNotice(`Updated role for ${email} to ${role}.`);
  }

  function removeMember(member: TeamMember) {
    change(current.filter((m) => m.email !== member.email));
    setNotice(member.pending ? `Revoked invite for ${member.email}.` : `Removed ${member.name ?? member.email}.`);
    setRemoving(null);
  }


  return (
    <section
      data-slot="team-members"
      className={cn("mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <p role="status" className="sr-only">
        {notice}
      </p>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 text-muted-foreground">{seatsUsed} of {seatLimit} seats used in {workspace}</p>
        </div>
        <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
          <DialogTrigger render={<Button />}>
            <UserPlusIcon /> Invite members
          </DialogTrigger>
          <DialogContent>
            <form
              method="post"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                submitInvites();
              }}
            >
              <DialogHeader>
                <DialogTitle>Invite team members</DialogTitle>
                <DialogDescription>Separate addresses with commas or new lines.</DialogDescription>
              </DialogHeader>
              <DialogBody>
                <Field label="Email addresses" error={inviteError} description={`${Math.max(0, seatLimit - seatsUsed)} seats left.`}>
                  <Textarea
                    rows={3}
                    placeholder={"sam@example.com, alex@example.com"}
                    value={inviteText}
                    onChange={(event) => {
                      setInviteText(event.target.value);
                      setInviteError("");
                    }}
                  />
                </Field>
                <Field label="Role">
                  <Select
                    aria-label="Invite role"
                    value={inviteRole}
                    onValueChange={(next) => next && setInviteRole(next)}
                    options={roles.filter((r) => r !== "Owner").map((r) => ({ value: r, label: r }))}
                  />
                </Field>
              </DialogBody>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setInviteOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Send invites</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <SegmentedControl
          size="sm"
          aria-label="Directory view"
          value={view}
          onValueChange={(next) => setView(next as "active" | "pending")}
          options={[
            { value: "active", label: `Members (${activeMembers.length})` },
            { value: "pending", label: `Pending (${pendingInvites.length})` },
          ]}
        />
        <InputGroup leading={<SearchIcon />} className="w-full sm:ms-auto sm:max-w-60">
          <Input
            type="search"
            aria-label="Search team"
            placeholder="Search by name or email"
            value={query}
            onValueChange={setQuery}
          />
        </InputGroup>
        <div className="w-full sm:w-36">
          <Select
            aria-label="Filter by role"
            value={roleFilter}
            onValueChange={(next) => setRoleFilter(next ?? "all")}
            options={[{ value: "all", label: "All roles" }, ...roles.map((r) => ({ value: r, label: r }))]}
          />
        </div>
      </div>

      {/* Member list */}
      <Card className="overflow-hidden">
        {shown.length ? (
          <>
          <div aria-hidden className="hidden grid-cols-[minmax(0,1fr)_7rem_7rem_7rem_9rem] gap-x-4 border-b border-border px-5 py-2.5 text-xs font-medium text-muted-foreground md:grid">
            <span>Name</span>
            <span>Team</span>
            <span>{view === "pending" ? "" : "Two-factor"}</span>
            <span>{view === "pending" ? "Sent" : "Last active"}</span>
            <span className="pe-9 text-end">{view === "pending" ? "" : "Role"}</span>
          </div>
          <ul className="divide-y divide-border">
            {shown.map((member) => (
              <li key={member.email} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-3 md:grid-cols-[minmax(0,1fr)_7rem_7rem_7rem_9rem]">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={member.name ?? member.email} size="md" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{member.name ?? member.email}</p>
                    <p className="truncate text-[13px] text-muted-foreground">
                      {member.pending ? `Invited by ${member.invitedBy ?? "an admin"}` : member.email}
                    </p>
                  </div>
                </div>
                <span className="truncate text-[13px] text-muted-foreground max-md:hidden">{member.team}</span>
                <span className="text-[13px] max-md:hidden">
                  {member.pending ? null : member.twoFactor ? <span className="text-muted-foreground">On</span> : <Badge tone="warning" dot>Off</Badge>}
                </span>
                <span className="text-[13px] text-muted-foreground tabular-nums max-md:hidden">{member.pending ? member.sentAt : (member.lastActive ?? "Recently")}</span>

                {member.pending ? (
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      aria-label={`Resend invite to ${member.email}`}
                      onClick={() => setNotice(`Resent invitation to ${member.email}.`)}
                    >
                      Resend
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Revoke invite for ${member.email}`}
                      onClick={() => removeMember(member)}
                    >
                      Revoke
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center justify-end gap-1">
                    <Menu>
                      <MenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={member.role === "Owner"}
                            aria-label={`${member.role} role for ${member.name ?? member.email}`}
                          />
                        }
                      >
                        {member.role}
                        {member.role !== "Owner" ? <ChevronDownIcon /> : null}
                      </MenuTrigger>
                      <MenuContent align="end">
                        {roles
                          .filter((r) => r !== "Owner")
                          .map((r) => (
                            <MenuItem key={r} onClick={() => setRole(member.email, r)}>
                              {r}
                            </MenuItem>
                          ))}
                      </MenuContent>
                    </Menu>
                    <Menu>
                      <MenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`More actions for ${member.name ?? member.email}`}
                          />
                        }
                      >
                        <MoreHorizontalIcon />
                      </MenuTrigger>
                      <MenuContent align="end">
                        <MenuItem onClick={() => setNotice(`Copied ${member.email}`)}>Copy email</MenuItem>
                        <MenuSeparator />
                        <MenuItem
                          tone="destructive"
                          disabled={member.role === "Owner"}
                          onClick={() => setRemoving(member)}
                        >
                          <Trash2Icon /> Remove member
                        </MenuItem>
                      </MenuContent>
                    </Menu>
                  </div>
                )}
              </li>
            ))}
          </ul>
          </>
        ) : (
          <EmptyState
            className="py-12"
            icon={<SearchIcon />}
            title="No matching people"
            description="Try clearing the search query or role filter."
          />
        )}
      </Card>

      <AlertDialog
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove ${removing?.name ?? removing?.email}?`}
        description={`They lose access to ${workspace} right away. Their past work stays.`}
        confirmLabel="Remove member"
        tone="destructive"
        onConfirm={() => {
          if (removing) removeMember(removing);
        }}
      />
    </section>
  );
}
