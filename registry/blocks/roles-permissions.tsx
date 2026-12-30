"use client";

import { LockIcon, PlusIcon, RotateCcwIcon, SearchIcon } from "lucide-react";
import { type ComponentProps, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input, InputGroup } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type PermissionGroup = {
  group: string;
  items: { key: string; label: string; description: string }[];
};

export type RolesPermissionsProps = Omit<
  ComponentProps<"section">,
  "heading" | "permissions" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  workspace?: string;
  permissions?: string[];
  value?: Record<string, string[]>;
  defaultValue?: Record<string, string[]>;
  onValueChange?: (next: Record<string, string[]>) => void;
};

const defaultGroups: PermissionGroup[] = [
  {
    group: "Projects and content",
    items: [
      { key: "projects.view", label: "View projects", description: "Browse dashboards, briefs and release timelines." },
      { key: "projects.edit", label: "Edit projects", description: "Create tasks, update specs and attach files." },
      { key: "projects.publish", label: "Publish releases", description: "Approve and push changes to production." },
      { key: "projects.archive", label: "Archive or delete", description: "Move completed workspaces to cold storage." },
    ],
  },
  {
    group: "Team and security",
    items: [
      { key: "team.invite", label: "Invite members", description: "Send invitations and assign non-owner roles." },
      { key: "team.roles", label: "Manage roles", description: "Modify capability grants for custom roles." },
      { key: "security.audit", label: "View audit log", description: "Inspect sign-ins, token usage and exports." },
      { key: "security.sso", label: "Configure SSO", description: "Manage SAML providers and domain verification." },
    ],
  },
  {
    group: "Billing and developer tools",
    items: [
      { key: "billing.view", label: "View invoices", description: "Download receipts and review usage meters." },
      { key: "billing.manage", label: "Change plan", description: "Upgrade seats, update cards and set spend caps." },
      { key: "dev.keys", label: "Manage API keys", description: "Create, rotate and revoke server tokens." },
      { key: "dev.webhooks", label: "Manage webhooks", description: "Register endpoints and replay failed events." },
    ],
  },
];

const allKeys = defaultGroups.flatMap((g) => g.items.map((i) => i.key));

const defaultMatrix: Record<string, string[]> = {
  Owner: allKeys,
  Admin: allKeys.filter((k) => k !== "billing.manage"),
  Editor: ["projects.view", "projects.edit", "projects.publish", "dev.webhooks"],
  Analyst: ["projects.view", "security.audit", "billing.view"],
  Viewer: ["projects.view"],
};

const roleCounts: Record<string, number> = { Owner: 1, Admin: 2, Editor: 5, Analyst: 3, Viewer: 4 };

export function RolesPermissions({
  heading = "Roles and permissions",
  workspace = "Cinder Analytics",
  permissions,
  value,
  defaultValue = defaultMatrix,
  onValueChange,
  className,
  ...rest
}: RolesPermissionsProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [query, setQuery] = useState("");
  const [mobileRole, setMobileRole] = useState("Admin");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [roleName, setRoleName] = useState("");
  const [cloneFrom, setCloneFrom] = useState("Editor");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const groups: PermissionGroup[] = useMemo(() => {
    if (!permissions) return defaultGroups;
    return [{ group: "Capabilities", items: permissions.map((p) => ({ key: p, label: p, description: "" })) }];
  }, [permissions]);

  const roleNames = Object.keys(current);
  const activeMobileRole = roleNames.includes(mobileRole) ? mobileRole : roleNames[0] ?? "";
  const q = query.trim().toLowerCase();

  const filteredGroups = useMemo(
    () =>
      groups
        .map((g) => ({
          ...g,
          items: q ? g.items.filter((i) => `${i.label} ${i.description} ${g.group}`.toLowerCase().includes(q)) : g.items,
        }))
        .filter((g) => g.items.length > 0),
    [groups, q],
  );

  function togglePermission(role: string, permKey: string, enabled: boolean) {
    if (role === "Owner") return;
    const prev = current[role] ?? [];
    const next = enabled ? Array.from(new Set([...prev, permKey])) : prev.filter((k) => k !== permKey);
    change({ ...current, [role]: next });
    setNotice(`${enabled ? "Granted" : "Removed"} ${permKey} for ${role}.`);
  }

  function addRole() {
    const clean = roleName.trim();
    if (!clean) {
      setError("Enter a role name.");
      return;
    }
    if (roleNames.some((r) => r.toLowerCase() === clean.toLowerCase())) {
      setError("That role already exists.");
      return;
    }
    change({ ...current, [clean]: [...(current[cloneFrom] ?? [])] });
    setMobileRole(clean);
    setRoleName("");
    setError("");
    setDialogOpen(false);
    setNotice(`Created role ${clean} from ${cloneFrom}.`);
  }

  return (
    <section
      data-slot="roles-permissions"
      className={cn("mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <p role="status" className="sr-only">
        {notice}
      </p>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 text-muted-foreground">{workspace} · Configure capability grants across built-in and custom roles.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              change(defaultValue);
              setNotice("Restored default role permissions.");
            }}
          >
            <RotateCcwIcon /> Reset defaults
          </Button>
          <Dialog open={dialogOpen} onOpenChange={(next) => { setDialogOpen(next); if (!next) setError(""); }}>
            <DialogTrigger render={<Button size="sm" />}>
              <PlusIcon /> New role
            </DialogTrigger>
            <DialogContent className="max-w-sm">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  addRole();
                }}
              >
                <DialogHeader>
                  <DialogTitle>Create custom role</DialogTitle>
                  <DialogDescription>Start from an existing role template and tailor its permissions.</DialogDescription>
                </DialogHeader>
                <DialogBody>
                  <Field label="Role name" error={error}>
                    <Input
                      autoFocus
                      placeholder="Release manager"
                      value={roleName}
                      onValueChange={(next) => { setRoleName(next); setError(""); }}
                    />
                  </Field>
                  <Field label="Base role template">
                    <Select
                      aria-label="Template role"
                      value={cloneFrom}
                      onValueChange={(next) => next && setCloneFrom(next)}
                      options={roleNames.map((r) => ({ value: r, label: r }))}
                    />
                  </Field>
                </DialogBody>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Create role</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <InputGroup leading={<SearchIcon />} className="w-full sm:max-w-72">
          <Input
            type="search"
            aria-label="Filter permissions"
            placeholder="Search permissions"
            value={query}
            onValueChange={setQuery}
          />
        </InputGroup>
        <span className="text-xs text-muted-foreground">Owner grants are locked to prevent accidental workspace lockout.</span>
      </div>

      {/* Mobile role switcher (<md) */}
      <div className="flex flex-col gap-3 md:hidden">
        <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]" role="tablist" aria-label="Choose role">
          {roleNames.map((role) => {
            const active = role === activeMobileRole;
            return (
              <button
                key={role}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMobileRole(role)}
                className={cn(
                  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium outline-none focus-visible:outline-2 focus-visible:outline-ring",
                  active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground",
                )}
              >
                {role}
                <span className={cn("text-xs tabular-nums", active ? "text-primary-foreground" : "text-muted-foreground")}>
                  {(current[role] ?? []).length}
                </span>
              </button>
            );
          })}
        </div>
        {filteredGroups.map((group) => (
          <Card key={group.group} className="overflow-hidden">
            <div className="border-b border-border bg-tray px-4 py-2.5 text-xs font-medium text-muted-foreground">
              {group.group}
            </div>
            <ul className="divide-y divide-border">
              {group.items.map((item) => {
                const locked = activeMobileRole === "Owner";
                const checked = (current[activeMobileRole] ?? []).includes(item.key);
                return (
                  <li key={item.key} className="flex items-start justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium">{item.label}</p>
                      {item.description ? <p className="text-xs text-muted-foreground">{item.description}</p> : null}
                    </div>
                    <Checkbox
                      aria-label={`${item.label} for ${activeMobileRole}`}
                      disabled={locked}
                      checked={checked}
                      onCheckedChange={(on) => togglePermission(activeMobileRole, item.key, !!on)}
                    />
                  </li>
                );
              })}
            </ul>
          </Card>
        ))}
      </div>

      {/* Desktop full matrix (md+) */}
      <Card className="hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-start">
            <thead>
              <tr className="border-b border-border bg-tray/70">
                <th className="px-5 py-3.5 text-start text-xs font-medium text-muted-foreground">Permission</th>
                {roleNames.map((role) => (
                  <th key={role} className="w-28 px-3 py-3.5 text-center">
                    <div className="inline-flex flex-col items-center gap-1">
                      <span className="inline-flex items-center gap-1 text-[13px] font-medium text-foreground">
                        {role}
                        {role === "Owner" ? <LockIcon className="size-3 text-muted-foreground" aria-hidden /> : null}
                      </span>
                      <Badge tone="neutral" size="sm">
                        {roleCounts[role] ?? 0} {(roleCounts[role] ?? 0) === 1 ? "member" : "members"}
                      </Badge>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredGroups.map((group) => (
                <FragmentGroup
                  key={group.group}
                  group={group}
                  roleNames={roleNames}
                  matrix={current}
                  onToggle={togglePermission}
                />
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </section>
  );
}

function FragmentGroup({
  group,
  roleNames,
  matrix,
  onToggle,
}: {
  group: PermissionGroup;
  roleNames: string[];
  matrix: Record<string, string[]>;
  onToggle: (role: string, key: string, on: boolean) => void;
}) {
  return (
    <>
      <tr className="border-b border-border bg-tray/45">
        <td colSpan={roleNames.length + 1} className="px-5 py-2 text-xs font-medium text-muted-foreground">
          {group.group}
        </td>
      </tr>
      {group.items.map((item) => (
        <tr key={item.key} className="border-b border-border last:border-b-0 hover:bg-accent/40">
          <td className="px-5 py-3">
            <p className="text-[13px] font-medium">{item.label}</p>
            {item.description ? <p className="text-xs text-muted-foreground">{item.description}</p> : null}
          </td>
          {roleNames.map((role) => {
            const locked = role === "Owner";
            const checked = (matrix[role] ?? []).includes(item.key);
            return (
              <td key={role} className="px-3 py-3 text-center">
                <div className="inline-flex justify-center">
                  <Checkbox
                    aria-label={`${item.label} for ${role}`}
                    disabled={locked}
                    checked={checked}
                    onCheckedChange={(on) => onToggle(role, item.key, !!on)}
                  />
                </div>
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );
}
