"use client";

import { AlertTriangleIcon, ArrowRightIcon, CheckCircle2Icon, FileSpreadsheetIcon, UploadIcon } from "lucide-react";
import { type ComponentProps, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { Stepper } from "@/components/ui/stepper";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type ImportWizardProps = Omit<
  ComponentProps<"section">,
  "heading" | "labels" | "options" | "action" | "success" | "onSubmit"
> & {
  heading?: string;
  labels?: [string, string, string];
  options?: string[];
  action?: string;
  success?: string;
  onSubmit?: (source: File, choice: string) => void | Promise<void>;
};

type ColumnMap = { csvHeader: string; sample: string; target: string };
type RowIssue = { row: number; name: string; email: string; company: string; issue: string; skipped?: boolean };

const targetFields = [
  { value: "full_name", label: "Full name" },
  { value: "email", label: "Email address" },
  { value: "company", label: "Company" },
  { value: "role", label: "Job title" },
  { value: "phone", label: "Phone number" },
  { value: "ignore", label: "Skip column" },
];

const initialColumns: ColumnMap[] = [
  { csvHeader: "contact_name", sample: "Elena Vasquez, Graham Ellis", target: "full_name" },
  { csvHeader: "work_email", sample: "elena@pacificroasters.example", target: "email" },
  { csvHeader: "org_name", sample: "Pacific Roasters Collective", target: "company" },
  { csvHeader: "title", sample: "Head of Roasting, Buyer", target: "role" },
  { csvHeader: "legacy_ext", sample: "x402, x119", target: "ignore" },
];

const initialIssues: RowIssue[] = [
  { row: 18, name: "Marcus Grant", email: "marcus@cinder", company: "Cinder Analytics", issue: "Incomplete email domain" },
  { row: 47, name: "Sonia Patel", email: "", company: "Birchwood Health", issue: "Missing required email" },
];

const previewRows = [
  { name: "Elena Vasquez", email: "elena@pacificroasters.example", company: "Pacific Roasters", role: "Head of Roasting" },
  { name: "Graham Ellis", email: "ap@pacificroasters.example", company: "Pacific Roasters", role: "Accounts Payable" },
  { name: "Kenji Takahashi", email: "kenji@cinderanalytics.example", company: "Cinder Analytics", role: "Platform Lead" },
  { name: "Clara Lindqvist", email: "clara@solstice.example", company: "Solstice Studio", role: "Design Lead" },
];

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ImportWizard({
  heading = "Import contacts",
  labels = ["Map columns", "Fix errors", "Preview and confirm"],
  options = ["Skip existing emails", "Update matching contacts"],
  action = "Import 142 contacts",
  success = "142 contacts imported into Redwood CRM.",
  onSubmit,
  className,
  ...rest
}: ImportWizardProps) {
  const [step, setStep] = useState(0);
  const [fileName, setFileName] = useState("q2-wholesale-contacts.csv");
  const [fileObj, setFileObj] = useState<File | undefined>(undefined);
  const [columns, setColumns] = useState<ColumnMap[]>(initialColumns);
  const [issues, setIssues] = useState<RowIssue[]>(initialIssues);
  const [duplicateRule, setDuplicateRule] = useState(options[0] ?? "Skip existing emails");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const unresolvedCount = issues.filter((row) => !row.skipped && !emailRe.test(row.email.trim())).length;
  const mappedCount = columns.filter((c) => c.target !== "ignore").length;
  const hasEmailMapped = columns.some((c) => c.target === "email");

  function updateTarget(header: string, target: string) {
    setColumns((prev) => prev.map((c) => (c.csvHeader === header ? { ...c, target } : c)));
    setError("");
  }

  function updateIssueEmail(rowNum: number, email: string) {
    setIssues((prev) => prev.map((r) => (r.row === rowNum ? { ...r, email, skipped: false } : r)));
  }

  function toggleSkip(rowNum: number) {
    setIssues((prev) => prev.map((r) => (r.row === rowNum ? { ...r, skipped: !r.skipped } : r)));
  }

  async function nextStep() {
    setError("");
    if (step === 0) {
      if (!hasEmailMapped) {
        setError("Map at least one CSV column to Email address before continuing.");
        return;
      }
      setStep(1);
      return;
    }
    if (step === 1) {
      if (unresolvedCount > 0) {
        setError(`Fix or skip the ${unresolvedCount} remaining row ${unresolvedCount === 1 ? "error" : "errors"} before importing.`);
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      setBusy(true);
      try {
        const payload = fileObj ?? new File(["name,email\n"], fileName, { type: "text/csv" });
        await onSubmit?.(payload, duplicateRule);
        setStep(3);
      } catch {
        setError("Import failed. Check your connection and try again.");
      } finally {
        setBusy(false);
      }
    }
  }

  return (
    <section
      data-slot="import-wizard"
      className={cn("mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 text-muted-foreground">Redwood CRM · Map CSV headers, resolve invalid rows and preview records.</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            className="sr-only"
            aria-label="Choose CSV file"
            onChange={(event) => {
              const picked = event.target.files?.[0];
              if (picked) {
                setFileObj(picked);
                setFileName(picked.name);
              }
            }}
          />
          <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
            <UploadIcon /> Replace CSV
          </Button>
        </div>
      </header>

      <Stepper steps={labels.map((title) => ({ title }))} current={step} />

      {/* Active source file bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-tray/70 px-3.5 py-2.5 text-xs">
        <span className="inline-flex items-center gap-2 font-medium">
          <FileSpreadsheetIcon className="size-4 text-brand" aria-hidden />
          {fileName}
        </span>
        <span className="text-muted-foreground tabular-nums">142 rows · {mappedCount} of {columns.length} columns mapped</span>
      </div>

      {step === 3 ? (
        <Card className="p-6">
          <Alert tone="success" icon={<CheckCircle2Icon />} title={success}>
            Skipped {issues.filter((i) => i.skipped).length} rows · Duplicate rule: {duplicateRule}.
          </Alert>
          <div className="mt-4">
            <Button variant="outline" size="sm" onClick={() => { setStep(0); setIssues(initialIssues); }}>
              Start another import
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          {step === 0 ? (
            <>
              <CardHeader>
                <CardTitle>Match CSV columns to Redwood fields</CardTitle>
                <CardDescription>Auto-matched 4 columns from your header row. Choose “Skip column” to ignore a column.</CardDescription>
              </CardHeader>
              <div className="border-t border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>CSV column</TableHead>
                      <TableHead className="hidden sm:table-cell">Sample values</TableHead>
                      <TableHead>Destination field</TableHead>
                      <TableHead className="hidden w-24 text-end md:table-cell">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {columns.map((col) => (
                      <TableRow key={col.csvHeader}>
                        <TableCell className="font-mono text-xs font-medium">{col.csvHeader}</TableCell>
                        <TableCell className="hidden max-w-56 truncate text-xs text-muted-foreground sm:table-cell">{col.sample}</TableCell>
                        <TableCell>
                          <Select
                            size="sm"
                            aria-label={`Map ${col.csvHeader}`}
                            value={col.target}
                            onValueChange={(next) => next && updateTarget(col.csvHeader, next)}
                            options={targetFields}
                          />
                        </TableCell>
                        <TableCell className="hidden text-end md:table-cell">
                          <Badge tone={col.target === "ignore" ? "neutral" : "success"} size="sm" dot>
                            {col.target === "ignore" ? "Skipped" : "Mapped"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          ) : step === 1 ? (
            <>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Resolve validation errors
                  <Badge tone={unresolvedCount > 0 ? "warning" : "success"} size="sm">
                    {unresolvedCount > 0 ? `${unresolvedCount} left` : "All clear"}
                  </Badge>
                </CardTitle>
                <CardDescription>Edit invalid email addresses inline or mark rows to skip during import.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 border-t border-border pt-4">
                {issues.map((row) => {
                  const valid = emailRe.test(row.email.trim());
                  return (
                    <div key={row.row} className="flex flex-col gap-2.5 rounded-xl border border-border bg-tray/50 p-3.5 sm:flex-row sm:items-center">
                      <div className="min-w-40 flex-1">
                        <div className="flex items-center gap-2">
                          <Badge tone="outline" size="sm" className="tabular-nums">Row {row.row}</Badge>
                          <span className="font-medium">{row.name}</span>
                          <span className="text-xs text-muted-foreground">· {row.company}</span>
                        </div>
                        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                          {!valid && !row.skipped ? <AlertTriangleIcon className="size-3.5 text-warning" aria-hidden /> : null}
                          {row.skipped ? "Row will be skipped" : valid ? "Valid email address" : row.issue}
                        </p>
                      </div>
                      <div className="flex flex-1 items-center gap-2">
                        <Input
                          size={24}
                          aria-label={`Email for ${row.name}`}
                          placeholder="name@company.example"
                          disabled={row.skipped}
                          value={row.email}
                          onValueChange={(next) => updateIssueEmail(row.row, next)}
                        />
                        <Button type="button" variant="outline" size="sm" onClick={() => toggleSkip(row.row)}>
                          {row.skipped ? "Keep" : "Skip"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </>
          ) : (
            <>
              <CardHeader>
                <CardTitle>Preview and duplicate handling</CardTitle>
                <CardDescription>Showing first 4 mapped records ready for import.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-5 border-t border-border pt-4">
                <RadioGroup
                  variant="cards"
                  aria-label="Duplicate handling"
                  value={duplicateRule}
                  onValueChange={setDuplicateRule}
                  options={options.map((label) => ({ value: label, label }))}
                />
                <div className="overflow-hidden rounded-xl border border-border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead className="hidden sm:table-cell">Company</TableHead>
                        <TableHead className="hidden md:table-cell">Title</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {previewRows.map((row) => (
                        <TableRow key={row.email}>
                          <TableCell className="font-medium">{row.name}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{row.email}</TableCell>
                          <TableCell className="hidden sm:table-cell">{row.company}</TableCell>
                          <TableCell className="hidden text-muted-foreground md:table-cell">{row.role}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </>
          )}

          {error ? (
            <div className="px-4 pb-2 sm:px-5">
              <p role="alert" className="text-xs text-destructive">{error}</p>
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-2 border-t border-border bg-tray/40 px-4 py-3 sm:px-5">
            <Button type="button" variant="outline" size="sm" disabled={step === 0 || busy} onClick={() => { setStep(step - 1); setError(""); }}>
              Back
            </Button>
            <Button type="button" size="sm" loading={busy} onClick={() => void nextStep()}>
              {step === 2 ? action : <>Continue <ArrowRightIcon className="rtl:-scale-x-100" /></>}
            </Button>
          </div>
        </Card>
      )}
    </section>
  );
}
