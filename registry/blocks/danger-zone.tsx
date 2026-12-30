"use client";

import { type ComponentProps, type ReactNode, useState } from "react";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** Each action shows only when you pass its callback. Throw to report a failure. */
export type DangerZoneProps = ComponentProps<"section"> & {
  heading?: string;
  workspace?: string;
  /** What goes away with the workspace. */
  contents?: string;
  /** People who can become the owner. */
  admins?: { value: string; label: string }[];
  onExport?: () => void | Promise<void>;
  onTransfer?: (owner: string) => void | Promise<void>;
  onPause?: (paused: boolean) => void | Promise<void>;
  onDelete?: (name: string) => void | Promise<void>;
};

const defaultAdmins = [
  { value: "kenji@kestrel.example", label: "Kenji Takahashi" },
  { value: "sonia@kestrel.example", label: "Sonia Patel" },
];

function Row({ title, note, children }: { title: ReactNode; note: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-(--pad) py-4">
      <div className="min-w-56 flex-1">
        <h2 className="font-medium">{title}</h2>
        <p className="mt-0.5 max-w-[60ch] text-[13px] text-pretty text-muted-foreground">{note}</p>
      </div>
      {children}
    </div>
  );
}

export function DangerZone({
  heading = "Close or hand over",
  workspace = "Kestrel",
  contents = "12 people lose access, and 48 projects and 18 GB of files are erased.",
  admins = defaultAdmins,
  onExport,
  onTransfer,
  onPause,
  onDelete,
  className,
  ...rest
}: DangerZoneProps) {
  const [typed, setTyped] = useState("");
  const [owner, setOwner] = useState(admins[0]?.value ?? "");
  const [paused, setPaused] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [exportFailed, setExportFailed] = useState(false);
  const [notice, setNotice] = useState("");

  /** Throws again, so the open dialog stays and shows the error. */
  async function run(work: (() => void | Promise<void>) | undefined, done: string, problem: string) {
    setError("");
    try {
      await work?.();
    } catch (reason) {
      setError(problem);
      throw reason;
    }
    setNotice(done);
  }
  const reset = () => {
    setTyped("");
    setError("");
  };
  const problem = error ? <p role="alert" className="mt-3 text-[13px] text-destructive">{error}</p> : null;

  return (
    <section data-slot="danger-zone" className={cn("mx-auto w-full max-w-3xl px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10", className)} {...rest}>
      <p role="status" className="sr-only">{notice}</p>
      <h1 className="text-2xl font-medium tracking-tight">{deleted ? `${workspace} is closed` : heading}</h1>
      <p className="mt-1 text-pretty text-muted-foreground">
        {deleted ? "Everyone has been signed out. You can ask support to bring it back for 7 days." : `These change ${workspace} for everyone in it.`}
      </p>

      {deleted ? null : (
        <Card className="mt-6 divide-y divide-border">
          {onExport ? (
            <Row title="Download a copy" note={exportFailed ? <span role="alert" className="text-destructive">The copy could not be made. Try again in a minute.</span> : "Projects, files and invoices in one ZIP file. Do this before you delete anything."}>
              <Button
                variant="outline"
                loading={exporting}
                onClick={async () => {
                  setExporting(true);
                  setExportFailed(false);
                  try {
                    await onExport();
                    setNotice("Your copy is being prepared.");
                  } catch {
                    setExportFailed(true);
                  } finally {
                    setExporting(false);
                  }
                }}
              >
                Download
              </Button>
            </Row>
          ) : null}
          {onTransfer ? (
            <Row title="Change the owner" note="The new owner takes over billing. You stay on as an admin.">
              <AlertDialog
                title={`Hand over ${workspace}?`}
                description="Only the new owner can give it back to you."
                confirmLabel="Change owner"
                trigger={<Button variant="outline">Change owner</Button>}
                onOpenChange={reset}
                onConfirm={() => run(() => onTransfer(owner), "The owner has changed.", "The owner was not changed. Try again in a minute.")}
              >
                <Field label="New owner">
                  <Select aria-label="New owner" value={owner} onValueChange={(next) => next && setOwner(next)} options={admins} />
                </Field>
                {problem}
              </AlertDialog>
            </Row>
          ) : null}
          {onPause ? (
            <Row
              title={
                <span className="flex items-center gap-3">
                  {paused ? "Open the workspace again" : "Pause the workspace"}
                  {paused ? <Badge dot tone="warning">Paused</Badge> : null}
                </span>
              }
              note="Everyone can still read, but nobody can make changes. Nothing is lost."
            >
              <AlertDialog
                title={paused ? `Open ${workspace} again?` : `Pause ${workspace}?`}
                description={paused ? "Everyone can make changes again right away." : "Everyone can read but not edit until you open it again."}
                confirmLabel={paused ? "Open again" : "Pause"}
                trigger={<Button variant="outline">{paused ? "Open again" : "Pause"}</Button>}
                onOpenChange={reset}
                onConfirm={async () => {
                  await run(() => onPause(!paused), paused ? "The workspace is open again." : "The workspace is paused.", "Nothing changed. Try again in a minute.");
                  setPaused(!paused);
                }}
              >
                {problem}
              </AlertDialog>
            </Row>
          ) : null}
          {onDelete ? (
            <Row title="Delete the workspace" note={contents}>
              <AlertDialog
                title={`Delete ${workspace}?`}
                description={contents}
                confirmLabel="Delete workspace"
                tone="destructive"
                confirmDisabled={typed !== workspace}
                trigger={<Button variant="destructive-soft">Delete workspace</Button>}
                onOpenChange={reset}
                onConfirm={async () => {
                  await run(() => onDelete(workspace), `${workspace} is closed.`, "The workspace was not deleted. Try again, or contact support.");
                  setDeleted(true);
                }}
              >
                <Field label={`Type ${workspace} to confirm`}>
                  <Input autoComplete="off" value={typed} onValueChange={setTyped} />
                </Field>
                {problem}
              </AlertDialog>
            </Row>
          ) : null}
        </Card>
      )}
    </section>
  );
}
