"use client";

import { ChevronDownIcon, MailIcon, MoreHorizontalIcon, SearchIcon, ShieldCheckIcon, Trash2Icon, UserPlusIcon } from "lucide-react";
import { type ComponentProps, useMemo, useState } from "react";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Input, InputGroup } from "@/components/ui/input";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { Progress } from "@/components/ui/progress";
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
  { email: "rachel.kim@cinderanalytics.example", role: "Editor", pending: true, invitedBy: "Kenji Takahashi", sentAt: "Sent 1 day ago" },
  { email: "lucas.mora@cinderanalytics.example", role: "Viewer", pending: true, invitedBy: "Nadia Alverez", sentAt: "Sent 3 days ago" },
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

  const share = seatLimit ? Math.min(100, (seatsUsed / seatLimit) * 100) : 0;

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
          <p className="mt-1 text-muted-foreground">{workspace} · Manage access, roles and pending invitations.</p>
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
                <DialogDescription>Separate multiple email addresses with commas or new lines.</DialogDescription>
              </DialogHeader>
              <DialogBody>
                <Field label="Email addresses" error={inviteError} description={`${Math.max(0, seatLimit - seatsUsed)} seats remaining on Growth plan.`}>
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

      {/* Seat usage summary */}
      <Card>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <Progress
              label={
                <span className="flex items-center gap-2">
                  Seat usage
                  <Badge tone="outline" size="sm" className="max-sm:hidden">Growth plan</Badge>
                </span>
              }
              value={share}
              valueLabel={`${seatsUsed} of ${seatLimit}`}
              tone={share >= 90 ? "warning" : "brand"}
            />
          </div>
          <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground tabular-nums">
            <span>{activeMembers.filter((m) => m.twoFactor).length}/{activeMembers.length} with 2FA</span>
            <span>{pendingInvites.length} pending</span>
          </div>
        </CardContent>
      </Card>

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
          <ul className="divide-y divide-border">
            {shown.map((member) => (
              <li key={member.email} className="flex flex-wrap items-center gap-3 px-4 py-3.5 sm:px-5">
                <Avatar name={member.name ?? member.email} size="md" />
                <div className="min-w-44 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{member.name ?? member.email}</span>
                    {member.team ? <Badge size="sm">{member.team}</Badge> : null}
                    {member.twoFactor ? (
                      <span className="inline-flex items-center gap-1 text-xs text-success" title="Two-factor enabled">
                        <ShieldCheckIcon className="size-3.5" aria-hidden />
                        <span className="sr-only">Two-factor enabled</span>
                      </span>
                    ) : null}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {member.pending ? `${member.sentAt ?? "Pending"} · Invited by ${member.invitedBy ?? "Admin"}` : member.email}
                  </p>
                </div>

                {!member.pending ? (
                  <span className="hidden w-24 text-end text-xs text-muted-foreground tabular-nums md:inline">
                    {member.lastActive ?? "Recently"}
                  </span>
                ) : null}

                {member.pending ? (
                  <div className="flex items-center gap-1.5">
                    <Badge tone="warning" dot>{member.role}</Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      aria-label={`Resend invite to ${member.email}`}
                      onClick={() => setNotice(`Resent invitation to ${member.email}.`)}
                    >
                      <MailIcon /> Resend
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
                  <div className="flex items-center gap-1.5">
                    <Menu>
                      <MenuTrigger
                        render={
                          <Button
                            variant="outline"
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
        description="They will lose access to Cinder Analytics immediately. Past activity logs remain preserved."
        confirmLabel="Remove member"
        tone="destructive"
        onConfirm={() => {
          if (removing) removeMember(removing);
        }}
      />
    </section>
  );
}
