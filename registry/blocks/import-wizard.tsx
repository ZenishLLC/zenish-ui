"use client";

import { ArrowRightIcon } from "lucide-react";
import { type ComponentProps, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type ImportColumn = { header: string; sample: string; target: string };
export type ImportIssue = { row: number; name: string; email: string; problem: string; skipped?: boolean };
export type ImportContact = { name: string; email: string; company: string };
export type ImportData = { rowCount: number; columns: ImportColumn[]; issues: ImportIssue[]; preview: ImportContact[] };

export type ImportWizardProps = Omit<ComponentProps<"section">, "onSubmit"> & {
  heading?: string;
  labels?: [string, string, string];
  /** What to do with contacts you already have. */
  options?: string[];
  action?: string;
  success?: string;
  fileName?: string;
  rowCount?: number;
  columns?: ImportColumn[];
  issues?: ImportIssue[];
  preview?: ImportContact[];
  /** Reads another file and returns what is in it. Throw when it cannot be read. Leave out to hide the button. */
  onFile?: (file: File) => Promise<ImportData>;
  onSubmit?: (source: File, choice: string, edits: { columns: ImportColumn[]; issues: ImportIssue[] }) => void | Promise<void>;
};

const fields = [
  { value: "full_name", label: "Full name" },
  { value: "email", label: "Email" },
  { value: "company", label: "Company" },
  { value: "role", label: "Job title" },
  { value: "phone", label: "Phone number" },
  { value: "ignore", label: "Leave out" },
];
const defaultColumns: ImportColumn[] = [
  { header: "Contact", sample: "Elena Vasquez", target: "full_name" },
  { header: "Work email", sample: "elena@pacificroasters.example", target: "email" },
  { header: "Organization", sample: "Pacific Roasters", target: "company" },
  { header: "Title", sample: "Head of roasting", target: "role" },
  { header: "Old extension", sample: "x402", target: "ignore" },
];
const defaultIssues: ImportIssue[] = [
  { row: 18, name: "Marcus Grant", email: "marcus@cinder", problem: "The address is cut off" },
  { row: 47, name: "Sonia Patel", email: "", problem: "No email address" },
];
const defaultPreview: ImportContact[] = [
  { name: "Elena Vasquez", email: "elena@pacificroasters.example", company: "Pacific Roasters" },
  { name: "Graham Ellis", email: "graham@pacificroasters.example", company: "Pacific Roasters" },
  { name: "Kenji Takahashi", email: "kenji@cinder.example", company: "Cinder Analytics" },
  { name: "Clara Lindqvist", email: "clara@solstice.example", company: "Solstice Studio" },
];
const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim());

export function ImportWizard({
  heading = "Import contacts",
  labels = ["Match columns", "Fix problems", "Review"],
  options = ["Keep the contact I have", "Update it from this file"],
  action,
  success,
  fileName = "wholesale-contacts.csv",
  rowCount: givenCount = 142,
  columns: givenColumns = defaultColumns,
  issues: givenIssues = defaultIssues,
  preview: givenPreview = defaultPreview,
  onFile,
  onSubmit,
  className,
  ...rest
}: ImportWizardProps) {
  const [step, setStep] = useState(0);
  const [file, setFile] = useState<File>();
  const [{ rowCount, preview }, setData] = useState({ rowCount: givenCount, preview: givenPreview });
  const [columns, setColumns] = useState(givenColumns);
  const [issues, setIssues] = useState(givenIssues);
  const [rule, setRule] = useState(options[0] ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const open = issues.filter((item) => !item.skipped && !isEmail(item.email)).length;
  const count = rowCount - issues.filter((item) => item.skipped).length;

  const edit = (row: number, change: Partial<ImportIssue>) => {
    setIssues((prev) => prev.map((item) => (item.row === row ? { ...item, ...change } : item)));
    setError("");
  };

  async function read(picked: File) {
    if (!onFile) return;
    setError("");
    try {
      const data = await onFile(picked);
      setData(data);
      setColumns(data.columns);
      setIssues(data.issues);
      setFile(picked);
      setStep(0);
    } catch {
      setError("That file could not be read. Save it as CSV and try again.");
    }
  }

  async function next() {
    setError("");
    if (step === 0 && !columns.some((item) => item.target === "email")) return setError("Match one column to Email. Every contact needs one.");
    if (step === 1 && open) return setError(`Fix or skip the ${open === 1 ? "last row" : `${open} rows left`} to continue.`);
    if (step === 2) {
      setBusy(true);
      try {
        await onSubmit?.(file ?? new File([], fileName, { type: "text/csv" }), rule, { columns, issues });
      } catch {
        return setError("Nothing was imported. Check your connection and try again.");
      } finally {
        setBusy(false);
      }
    }
    setStep(step + 1);
  }

  return (
    <section data-slot="import-wizard" className={cn("mx-auto w-full max-w-3xl px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10", className)} {...rest}>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 text-muted-foreground">{rowCount} rows in {file?.name ?? fileName}</p>
        </div>
        {step < 3 && onFile ? (
          <>
            <input
              ref={picker}
              type="file"
              accept=".csv"
              hidden
              aria-label="Choose a CSV file"
              onChange={(event) => {
                const picked = event.target.files?.[0];
                if (picked) void read(picked);
              }}
            />
            <Button variant="outline" onClick={() => picker.current?.click()}>Use another file</Button>
          </>
        ) : null}
      </header>

      <ol className="mt-6 mb-6 grid grid-cols-3 gap-2" aria-label="Steps">
        {labels.map((label, i) => (
          <li key={label} aria-current={i === step ? "step" : undefined} className={cn("border-t-2 pt-2 text-[13px] transition-colors duration-300", i <= step ? "border-control" : "border-border text-muted-foreground", i === step && "font-medium")}>
            {label}
            {i < step ? <span className="sr-only">, done</span> : null}
          </li>
        ))}
      </ol>

      {step === 3 ? (
        <div role="status">
          <h2 className="text-base font-medium">{success ?? `${count} contacts imported`}</h2>
          <p className="mt-1 text-muted-foreground">{count === rowCount ? "Every row made it in." : `${rowCount - count} skipped, as you asked.`}</p>
          <Button
            variant="outline"
            className="mt-5"
            onClick={() => {
              setStep(0);
              setIssues(givenIssues);
            }}
          >
            Import another file
          </Button>
        </div>
      ) : (
        <Card className="overflow-hidden">
          {step === 0 ? (
            <>
              <div aria-hidden className="grid grid-cols-[minmax(0,1fr)_1rem_minmax(0,1fr)] gap-x-4 border-b border-border px-(--pad) py-2.5 text-xs font-medium text-muted-foreground sm:grid-cols-[minmax(0,1fr)_1rem_14rem] sm:gap-x-6">
                <span>In your file</span>
                <span />
                <span>Goes to</span>
              </div>
              <ul className="divide-y divide-border">
                {columns.map((item) => (
                  <li key={item.header} className="grid grid-cols-[minmax(0,1fr)_1rem_minmax(0,1fr)] items-center gap-x-4 px-(--pad) py-3 sm:grid-cols-[minmax(0,1fr)_1rem_14rem] sm:gap-x-6">
                    <div className={cn("min-w-0 transition-opacity", item.target === "ignore" && "text-muted-foreground")}>
                      <p className="truncate font-medium">{item.header}</p>
                      <p className="truncate text-[13px] text-muted-foreground">{item.sample}</p>
                    </div>
                    <ArrowRightIcon className={cn("size-4 text-muted-foreground rtl:-scale-x-100", item.target === "ignore" && "invisible")} aria-hidden />
                    <Select
                      aria-label={`${item.header} goes to`}
                      value={item.target}
                      onValueChange={(target) => {
                        if (target) setColumns((prev) => prev.map((other) => (other.header === item.header ? { ...other, target } : other)));
                        setError("");
                      }}
                      options={fields}
                    />
                  </li>
                ))}
              </ul>
            </>
          ) : step === 1 ? (
            <>
              <CardHeader>
                <CardTitle>{open ? `${open} ${open === 1 ? "row needs" : "rows need"} your help` : "Every row is ready"}</CardTitle>
                <CardDescription>Correct the address, or skip the row to leave that person out.</CardDescription>
              </CardHeader>
              <ul className="divide-y divide-border border-t border-border">
                {issues.map((item) => (
                  <li key={item.row} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 px-(--pad) py-3 sm:grid-cols-[3.5rem_minmax(0,1fr)_16rem_3.5rem]">
                    <span className="text-[13px] text-muted-foreground tabular-nums max-sm:hidden">Row {item.row}</span>
                    <div className="min-w-0 max-sm:col-span-2">
                      <p className={cn("truncate font-medium", item.skipped && "text-muted-foreground")}>{item.name}</p>
                      <p className="text-[13px] text-muted-foreground">{item.skipped ? "Will be skipped" : isEmail(item.email) ? "Fixed" : item.problem}</p>
                    </div>
                    <Input type="email" aria-label={`Email for ${item.name}`} placeholder="name@company.example" disabled={item.skipped} value={item.email} onValueChange={(email) => edit(item.row, { email })} />
                    <Button variant="ghost" className="-me-3 justify-self-end" aria-label={`${item.skipped ? "Keep" : "Skip"} ${item.name}`} onClick={() => edit(item.row, { skipped: !item.skipped })}>
                      {item.skipped ? "Keep" : "Skip"}
                    </Button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <div className="grid gap-x-10 gap-y-3 px-(--pad) py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <p className="font-medium text-pretty">If someone is already in your contacts</p>
                <RadioGroup aria-label="If someone is already in your contacts" value={rule} onValueChange={setRule} options={options.map((label) => ({ value: label, label }))} className="gap-2.5" />
              </div>
              <div className="border-t border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead className="hidden sm:table-cell">Company</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {preview.map((item) => (
                      <TableRow key={item.email}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell className="text-muted-foreground">{item.email}</TableCell>
                        <TableCell className="hidden text-muted-foreground sm:table-cell">{item.company}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {count > preview.length ? <p className="border-t border-border px-(--pad) py-2.5 text-[13px] text-muted-foreground">And {count - preview.length} more</p> : null}
            </>
          )}

          <CardFooter className="flex-wrap justify-end">
            {error ? <p role="alert" className="me-auto text-destructive max-sm:w-full">{error}</p> : null}
            {step ? (
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => {
                  setStep(step - 1);
                  setError("");
                }}
              >
                Back
              </Button>
            ) : null}
            <Button loading={busy} onClick={() => void next()}>
              {step === 2 ? (action ?? `Import ${count} contacts`) : "Continue"}
            </Button>
          </CardFooter>
        </Card>
      )}
    </section>
  );
}
