"use client";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { type ComponentProps, useState } from "react";

export type DangerZoneProps = Omit<ComponentProps<"section">, "heading" | "workspace" | "onDelete"> & {
  heading?: string;
  workspace?: string;
  onDelete?: (name: string) => void | Promise<void>;
};
export function DangerZone({
  heading = "Delete workspace",
  workspace = "East Pier",
  onDelete,
  className,
  ...rest
}: DangerZoneProps) {
  const [text, setText] = useState("");
  const [deleted, setDeleted] = useState(false);
  const [error, setError] = useState(false);
  return (
    <section
      data-slot="danger-zone"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <Card className="mt-6 grid justify-items-start gap-5 p-6">
        {deleted ? (
          <p role="status">Workspace removed.</p>
        ) : (
          <>
            <p>Deleting {workspace} permanently removes all jobs, approvals and shared links.</p>
            <AlertDialog
              trigger={<Button variant="destructive-soft">Delete workspace</Button>}
              title={"Delete " + workspace + "?"}
              description="This action cannot be undone."
              confirmLabel="Permanently delete"
              tone="destructive"
              confirmDisabled={text !== workspace}
              onOpenChange={() => setText("")}
              onConfirm={async () => {
                try {
                  await onDelete?.(workspace);
                  setDeleted(true);
                } catch {
                  setError(true);
                }
              }}
            >
              <Field label={"Type " + workspace + " to confirm"}>
                <Input autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} />
              </Field>
            </AlertDialog>
            {error && <p role="alert">Deletion failed. Try again.</p>}
          </>
        )}
      </Card>
    </section>
  );
}
