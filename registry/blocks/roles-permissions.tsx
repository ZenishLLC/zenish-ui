"use client";

import { CheckIcon, PlusIcon, SearchIcon } from "lucide-react";
import { type ComponentProps, Fragment, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Input, InputGroup } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type PermissionGroup = { group: string; items: { key: string; label: string; description?: string }[] };

export type RolesPermissionsProps = Omit<ComponentProps<"section">, "value" | "defaultValue"> & {
  heading?: string;
  /** Plain names, or groups with descriptions. */
  permissions?: string[] | PermissionGroup[];
  /** People in each role. */
  members?: Record<string, number>;
  /** Permission keys by role. "Owner" always has everything and cannot be changed. */
  value?: Record<string, string[]>;
  defaultValue?: Record<string, string[]>;
  onValueChange?: (next: Record<string, string[]>) => void;
};

const defaultGroups: PermissionGroup[] = [
  {
    group: "Projects",
    items: [
      { key: "projects.view", label: "View projects", description: "Open boards, briefs and timelines" },
      { key: "projects.edit", label: "Edit projects", description: "Add tasks, change text and attach files" },
      { key: "projects.publish", label: "Publish", description: "Make changes visible to customers" },
      { key: "projects.archive", label: "Archive and delete", description: "Remove projects for everyone" },
    ],
  },
  {
    group: "People",
    items: [
      { key: "team.invite", label: "Invite members", description: "Add people in any role except owner" },
      { key: "team.roles", label: "Change roles", description: "Edit this page" },
      { key: "security.audit", label: "See the activity log", description: "Who signed in and what they changed" },
    ],
  },
  {
    group: "Money and connections",
    items: [
      { key: "billing.view", label: "View invoices", description: "Download bills and receipts" },
      { key: "billing.manage", label: "Change the plan", description: "Add seats and update the card" },
      { key: "dev.keys", label: "Manage connections", description: "Link other apps to this workspace" },
    ],
  },
];
const allKeys = defaultGroups.flatMap((group) => group.items.map((item) => item.key));
const defaultMatrix: Record<string, string[]> = {
  Owner: allKeys,
  Admin: allKeys.filter((key) => key !== "billing.manage"),
  Editor: ["projects.view", "projects.edit", "projects.publish"],
  Analyst: ["projects.view", "security.audit", "billing.view"],
  Viewer: ["projects.view"],
};
const defaultMembers = { Owner: 1, Admin: 2, Editor: 5, Analyst: 3, Viewer: 4 };

export function RolesPermissions({
  heading = "Roles",
  permissions = defaultGroups,
  members = defaultMembers,
  value,
  defaultValue = defaultMatrix,
  onValueChange,
  className,
  ...rest
}: RolesPermissionsProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState("Editor");
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [base, setBase] = useState("Viewer");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const roles = Object.keys(current);
  const shownRole = roles.includes(picked) ? picked : (roles[0] ?? "");
  const roleOptions = roles.map((role) => ({ value: role, label: role }));
  const named = permissions.filter((item) => typeof item === "string");
  const groups: PermissionGroup[] = named.length ? [{ group: "", items: named.map((item) => ({ key: item, label: item })) }] : permissions.filter((item) => typeof item !== "string");
  const search = query.trim().toLowerCase();
  const shown = groups.map((group) => ({ ...group, items: group.items.filter((item) => `${item.label} ${item.description ?? ""} ${group.group}`.toLowerCase().includes(search)) })).filter((group) => group.items.length);

  function toggle(role: string, item: { key: string; label: string }, on: boolean) {
    const held = current[role] ?? [];
    change({ ...current, [role]: on ? [...new Set([...held, item.key])] : held.filter((key) => key !== item.key) });
    setNotice(`${item.label} is ${on ? "on" : "off"} for ${role}.`);
  }

  function create() {
    const clean = name.trim();
    if (!clean) return setError("Enter a name for the role.");
    if (roles.some((role) => role.toLowerCase() === clean.toLowerCase())) return setError("There is already a role with that name.");
    change({ ...current, [clean]: [...(current[base] ?? [])] });
    setPicked(clean);
    setName("");
    setCreating(false);
    setNotice(`Created the role ${clean}.`);
  }

  return (
    <section data-slot="roles-permissions" className={cn("mx-auto w-full max-w-5xl px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10", className)} {...rest}>
      <p role="status" className="sr-only">{notice}</p>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 text-muted-foreground">Decide what each role can do. Owners can do everything.</p>
        </div>
        <Dialog
          open={creating}
          onOpenChange={(open) => {
            setCreating(open);
            setError("");
          }}
        >
          <DialogTrigger render={<Button />}>
            <PlusIcon /> New role
          </DialogTrigger>
          <DialogContent className="max-w-sm">
            <form
              method="post"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                create();
              }}
            >
              <DialogHeader>
                <DialogTitle>New role</DialogTitle>
                <DialogDescription>Copy a role you have, then change what differs.</DialogDescription>
              </DialogHeader>
              <DialogBody>
                <Field label="Role name" error={error}>
                  <Input
                    autoFocus
                    placeholder="Release manager"
                    value={name}
                    onValueChange={(next) => {
                      setName(next);
                      setError("");
                    }}
                  />
                </Field>
                <Field label="Copy from">
                  <Select aria-label="Copy from" value={base} onValueChange={(next) => next && setBase(next)} options={roleOptions} />
                </Field>
              </DialogBody>
              <DialogFooter>
                <Button variant="outline" onClick={() => setCreating(false)}>Cancel</Button>
                <Button type="submit">Create role</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      <div className="mt-6 mb-4 flex flex-wrap items-center gap-2.5">
        <InputGroup leading={<SearchIcon />} className="sm:max-w-64">
          <Input type="search" aria-label="Find a permission" placeholder="Find a permission" value={query} onValueChange={setQuery} />
        </InputGroup>
        {/* Phones show one role at a time. */}
        <div className="min-w-0 flex-1 md:hidden">
          <Select aria-label="Role to show" value={shownRole} onValueChange={(next) => next && setPicked(next)} options={roleOptions} />
        </div>
        {JSON.stringify(current) === JSON.stringify(defaultValue) ? null : (
          <Button
            variant="outline"
            className="ms-auto"
            onClick={() => {
              change(defaultValue);
              setNotice("Every role is back to how it started.");
            }}
          >
            Undo changes
          </Button>
        )}
      </div>

      <Card className="overflow-x-auto">
        {shown.length ? (
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th scope="col" className="ps-(--pad) text-start text-xs font-medium text-muted-foreground">
                  <span className="max-md:sr-only">Permission</span>
                  <span className="md:hidden">What {shownRole} can do</span>
                </th>
                {roles.map((role, i) => (
                  <th key={role} scope="col" className={cn("h-10 w-16 px-2 font-medium md:h-15 md:w-24", role !== shownRole && "max-md:hidden", i === roles.length - 1 && "md:pe-(--pad)")}>
                    <span className="max-md:sr-only">{role}</span>
                    <span className="block text-xs font-normal text-muted-foreground tabular-nums max-md:hidden">
                      {members[role] ?? 0} {members[role] === 1 ? "person" : "people"}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((group) => (
                <Fragment key={group.group}>
                  <tr className="border-t border-border">
                    <th scope="colgroup" colSpan={roles.length + 1} className={cn("px-(--pad) text-start text-[13px] font-normal text-muted-foreground", group.group ? "pt-5 pb-1" : "h-2")}>{group.group}</th>
                  </tr>
                  {group.items.map((item) => (
                    <tr key={item.key} className="transition-colors hover:bg-foreground/[0.025]">
                      <th scope="row" className="py-2.5 ps-(--pad) pe-4 text-start font-medium">
                        {item.label}
                        {item.description ? <span className="block text-[13px] font-normal text-muted-foreground">{item.description}</span> : null}
                      </th>
                      {roles.map((role, i) => (
                        <td key={role} className={cn("px-2 text-center max-md:pe-(--pad)", role !== shownRole && "max-md:hidden", i === roles.length - 1 && "md:pe-(--pad)")}>
                          {role === "Owner" ? (
                            <>
                              <CheckIcon className="ms-auto size-4 text-muted-foreground md:me-auto" aria-hidden />
                              <span className="sr-only">Always on</span>
                            </>
                          ) : (
                            <Checkbox className="ms-auto md:me-auto" aria-label={`${item.label} for ${role}`} checked={(current[role] ?? []).includes(item.key)} onCheckedChange={(on) => toggle(role, item, on)} />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr aria-hidden><td className="h-2.5" /></tr>
                </Fragment>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState title="No permission by that name" description="Try a shorter word, such as invite or plan." />
        )}
      </Card>
    </section>
  );
}
