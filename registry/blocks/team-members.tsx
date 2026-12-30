"use client";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { List } from "@/components/ui/list-item";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { ChevronDownIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";

export type TeamMembersProps = Omit<
  ComponentProps<"section">,
  "heading" | "roles" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  roles?: string[];
  value?: { email: string; role: string; pending?: boolean }[];
  defaultValue?: { email: string; role: string; pending?: boolean }[];
  onValueChange?: (next: { email: string; role: string; pending?: boolean }[]) => void;
};
export function TeamMembers({
  heading = "Team members",
  roles = ["Viewer", "Editor", "Manager"],
  value,
  defaultValue = [
    { email: "lea@example.com", role: "Manager" },
    { email: "mio@example.com", role: "Editor" },
    { email: "sana@example.com", role: "Viewer", pending: true },
  ],
  onValueChange,
  className,
  ...rest
}: TeamMembersProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [error, setError] = useState("");
  return (
    <section
      data-slot="team-members"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <form
        className="my-6 flex flex-wrap items-end gap-3"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const email = String(new FormData(e.currentTarget).get("email")).trim().toLowerCase();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError("Enter a complete email address.");
            return;
          }
          if (current.some((m) => m.email.toLowerCase() === email)) {
            setError("That address is already listed.");
            return;
          }
          change([...current, { email, role: roles[0] ?? "Viewer", pending: true }]);
          setError("");
          e.currentTarget.reset();
        }}
      >
        <Field className="min-w-44 flex-1" label="Invite by email" error={error}>
          <Input type="email" name="email" autoComplete="email" required />
        </Field>
        <Button type="submit">Invite member</Button>
      </form>
      <List>
        {current.map((m) => (
          <div key={m.email} className="flex flex-wrap items-center gap-3 p-4">
            <Avatar name={m.email} />
            <div className="min-w-32 flex-1">
              {m.email}
              {m.pending && <p className="text-xs text-muted-foreground">Pending</p>}
            </div>
            <Menu>
              <MenuTrigger render={<Button variant="outline" aria-label={m.role + " role for " + m.email} />}>
                {m.role}
                <ChevronDownIcon />
              </MenuTrigger>
              <MenuContent>
                {roles.map((role) => (
                  <MenuItem key={role} onClick={() => change(current.map((x) => (x === m ? { ...m, role } : x)))}>
                    {role}
                  </MenuItem>
                ))}
                {m.pending && (
                  <MenuItem tone="destructive" onClick={() => change(current.filter((x) => x !== m))}>
                    Cancel invite
                  </MenuItem>
                )}
              </MenuContent>
            </Menu>
          </div>
        ))}
      </List>
    </section>
  );
}
