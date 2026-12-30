"use client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { List } from "@/components/ui/list-item";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { type ComponentProps, useState } from "react";

export type RolesPermissionsProps = Omit<
  ComponentProps<"section">,
  "heading" | "permissions" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  permissions?: string[];
  value?: Record<string, string[]>;
  defaultValue?: Record<string, string[]>;
  onValueChange?: (next: Record<string, string[]>) => void;
};
export function RolesPermissions({
  heading = "Roles and permissions",
  permissions = ["View jobs", "Edit proofs", "Approve print runs", "Invite members"],
  value,
  defaultValue = { Editor: permissions.slice(0, 2), Reviewer: permissions.slice(0, 1), Manager: permissions },
  onValueChange,
  className,
  ...rest
}: RolesPermissionsProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [role, setRole] = useState(Object.keys(current)[0] ?? "");
  const active = current[role] ?? [];
  return (
    <section
      data-slot="roles-permissions"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <div className="my-6 flex flex-wrap gap-2">
        {Object.keys(current).map((r) => (
          <Button
            key={r}
            aria-pressed={r === role}
            variant={r === role ? "secondary" : "ghost"}
            onClick={() => setRole(r)}
          >
            {r}
          </Button>
        ))}
      </div>
      {role && (
        <List>
          {permissions.map((p) => (
            <div key={p} className="p-4">
              <Checkbox
                checked={active.includes(p)}
                onCheckedChange={(v) =>
                  change({ ...current, [role]: v ? [...active, p] : active.filter((x) => x !== p) })
                }
              >
                {p}
              </Checkbox>
            </div>
          ))}
        </List>
      )}
    </section>
  );
}
