"use client";

import { LayoutGridIcon, ListIcon, PlusIcon, SearchIcon } from "lucide-react";
import { type ComponentProps, useMemo, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { FilterChips } from "@/components/ui/filter-chips";
import { Input, InputGroup } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Stat } from "@/components/ui/stat";
import { cn } from "@/lib/utils";

export type ProjectRecord = {
  title: string;
  client: string;
  status: string;
  href: string;
  lead?: string;
  progress?: number;
  due?: string;
  budget?: number;
};

export type ProjectListProps = Omit<ComponentProps<"section">, "heading" | "loading" | "projects"> & {
  heading?: string;
  workspace?: string;
  loading?: boolean;
  projects?: ProjectRecord[];
};

const defaultProjects: ProjectRecord[] = [
  { title: "Transit fare wallet v2", client: "Cascadia Metro", status: "Active", href: "#proj-1", lead: "Nora Hayes", progress: 74, due: "Jun 18", budget: 92000 },
  { title: "Patient intake portal", client: "Birchwood Health", status: "At risk", href: "#proj-2", lead: "Ravi Patel", progress: 48, due: "May 29", budget: 64000 },
  { title: "Warehouse inventory API", client: "Harborline Freight", status: "Active", href: "#proj-3", lead: "Devon Brooks", progress: 86, due: "Jun 4", budget: 78500 },
  { title: "Retail POS offline mode", client: "Marlow Kitchen", status: "Review", href: "#proj-4", lead: "Claire Lin", progress: 94, due: "May 20", budget: 51000 },
  { title: "Grid telemetry dashboard", client: "Redwood Energy", status: "Active", href: "#proj-5", lead: "Sam Osei", progress: 62, due: "Jul 9", budget: 118000 },
  { title: "Brokerage onboarding flow", client: "Northwind Capital", status: "At risk", href: "#proj-6", lead: "Hannah Cho", progress: 35, due: "Jun 1", budget: 84000 },
  { title: "Field inspection app", client: "Solstice Civil", status: "Paused", href: "#proj-7", lead: "Callum Reid", progress: 22, due: "Aug 15", budget: 46000 },
  { title: "Annual report microsite", client: "Vesper Foundation", status: "Completed", href: "#proj-8", lead: "Mina Sato", progress: 100, due: "May 2", budget: 28000 },
];

const statusTone = (status: string): "success" | "warning" | "brand" | "destructive" | "neutral" => {
  if (status === "Completed" || status === "Approved") return "success";
  if (status === "At risk") return "destructive";
  if (status === "Review" || status === "Proofing") return "warning";
  if (status === "Active" || status === "At press") return "brand";
  return "neutral";
};

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function ProjectList({
  heading = "Projects",
  workspace = "Kestrel Studio",
  loading = false,
  projects: provided = defaultProjects,
  className,
  ...rest
}: ProjectListProps) {
  const [rows, setRows] = useState<ProjectRecord[]>(provided);
  const [statuses, setStatuses] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"table" | "cards">("table");
  const [open, setOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftClient, setDraftClient] = useState("");
  const [draftLead, setDraftLead] = useState("Nora Hayes");
  const [notice, setNotice] = useState("");

  const allStatuses = useMemo(() => Array.from(new Set(rows.map((p) => p.status))), [rows]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((p) => {
      if (statuses.length && !statuses.includes(p.status)) return false;
      if (!q) return true;
      return `${p.title} ${p.client} ${p.lead ?? ""} ${p.status}`.toLowerCase().includes(q);
    });
  }, [rows, statuses, query]);

  const totalBudget = rows.reduce((sum, p) => sum + (p.budget ?? 0), 0);
  const atRisk = rows.filter((p) => p.status === "At risk").length;
  const activeCount = rows.filter((p) => p.status === "Active" || p.status === "Review").length;

  const columns: Column<ProjectRecord>[] = [
    {
      id: "title",
      header: "Project",
      sort: (p) => p.title,
      cell: (p) => (
        <a href={p.href} className="block font-medium hover:underline">
          {p.title}
          <span className="block text-xs font-normal text-muted-foreground">{p.client}</span>
        </a>
      ),
    },
    {
      id: "lead",
      header: "Lead",
      sort: (p) => p.lead ?? "",
      className: "hidden md:table-cell",
      cell: (p) =>
        p.lead ? (
          <span className="flex items-center gap-2 text-[13px]">
            <Avatar name={p.lead} size="xs" />
            {p.lead}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      id: "status",
      header: "Status",
      sort: (p) => p.status,
      cell: (p) => <Badge tone={statusTone(p.status)} dot>{p.status}</Badge>,
    },
    {
      id: "progress",
      header: "Progress",
      sort: (p) => p.progress ?? 0,
      className: "hidden sm:table-cell w-36",
      cell: (p) => (
        <div className="flex items-center gap-2.5">
          <Progress value={p.progress ?? 0} size="sm" tone={p.status === "At risk" ? "warning" : p.progress === 100 ? "success" : "brand"} aria-label={`${p.title} progress`} />
          <span className="w-8 text-end text-xs text-muted-foreground tabular-nums">{p.progress ?? 0}%</span>
        </div>
      ),
    },
    {
      id: "due",
      header: "Target",
      sort: (p) => p.due ?? "",
      className: "hidden lg:table-cell",
      cell: (p) => <span className="text-muted-foreground tabular-nums">{p.due ?? "TBD"}</span>,
    },
    {
      id: "budget",
      header: "Budget",
      numeric: true,
      sort: (p) => p.budget ?? 0,
      className: "hidden sm:table-cell",
      cell: (p) => <span className="font-medium tabular-nums">{p.budget ? money(p.budget) : "—"}</span>,
    },
  ];

  function createProject() {
    if (!draftTitle.trim() || !draftClient.trim()) return;
    const created: ProjectRecord = {
      title: draftTitle.trim(),
      client: draftClient.trim(),
      status: "Active",
      href: `#proj-${Date.now()}`,
      lead: draftLead,
      progress: 10,
      due: "Aug 1",
      budget: 55000,
    };
    setRows((prev) => [created, ...prev]);
    setDraftTitle("");
    setDraftClient("");
    setOpen(false);
    setNotice(`Created project ${created.title}.`);
  }

  return (
    <section
      data-slot="project-list"
      className={cn("mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <p role="status" className="sr-only">
        {notice}
      </p>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 text-muted-foreground">{workspace} · Track active client deliveries, milestones and budgets.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button />}>
            <PlusIcon /> New project
          </DialogTrigger>
          <DialogContent className="max-w-sm">
            <form
              method="post"
              onSubmit={(event) => {
                event.preventDefault();
                createProject();
              }}
            >
              <DialogHeader>
                <DialogTitle>New project</DialogTitle>
                <DialogDescription>Add an engagement to the active delivery directory.</DialogDescription>
              </DialogHeader>
              <DialogBody>
                <Field label="Project title">
                  <Input autoFocus required placeholder="Mobile checkout redesign" value={draftTitle} onValueChange={setDraftTitle} />
                </Field>
                <Field label="Client">
                  <Input required placeholder="Harborline Freight" value={draftClient} onValueChange={setDraftClient} />
                </Field>
                <Field label="Project lead">
                  <Select
                    aria-label="Project lead"
                    value={draftLead}
                    onValueChange={(v) => v && setDraftLead(v)}
                    options={["Nora Hayes", "Ravi Patel", "Devon Brooks", "Claire Lin", "Sam Osei"].map((l) => ({ value: l, label: l }))}
                  />
                </Field>
              </DialogBody>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={!draftTitle.trim() || !draftClient.trim()}>Create project</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-4"><Stat label="Total projects" value={String(rows.length)} /></Card>
        <Card className="p-4"><Stat label="In flight" value={String(activeCount)} /></Card>
        <Card className="p-4"><Stat label="At risk" value={String(atRisk)} /></Card>
        <Card className="p-4"><Stat label="Active pipeline" value={money(totalBudget)} /></Card>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <FilterChips
          aria-label="Filter by status"
          value={statuses}
          onValueChange={setStatuses}
          options={allStatuses.map((s) => ({ value: s, label: s, count: rows.filter((p) => p.status === s).length }))}
        />
        <div className="ms-auto flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {view === "cards" ? (
            <InputGroup leading={<SearchIcon />} className="min-w-44 flex-1 sm:w-56">
              <Input type="search" aria-label="Search projects" placeholder="Search projects" value={query} onValueChange={setQuery} />
            </InputGroup>
          ) : null}
          <SegmentedControl
            size="sm"
            aria-label="View layout"
            value={view}
            onValueChange={(next) => setView(next as "table" | "cards")}
            options={[
              { value: "table", label: <span className="inline-flex items-center gap-1"><ListIcon className="size-3.5" aria-hidden /> Table</span> },
              { value: "cards", label: <span className="inline-flex items-center gap-1"><LayoutGridIcon className="size-3.5" aria-hidden /> Cards</span> },
            ]}
          />
        </div>
      </div>

      {view === "table" ? (
        <DataTable
          rows={filtered}
          loading={loading}
          columns={columns}
          getId={(p) => p.href}
          searchText={(p) => `${p.title} ${p.client} ${p.lead ?? ""} ${p.status}`}
          searchPlaceholder="Search projects or clients"
          pageSize={8}
        />
      ) : filtered.length ? (
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <Card key={p.href} className="justify-between">
              <CardContent className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <a href={p.href} className="block truncate font-medium hover:underline">{p.title}</a>
                    <p className="text-xs text-muted-foreground">{p.client}</p>
                  </div>
                  <Badge tone={statusTone(p.status)} dot>{p.status}</Badge>
                </div>
                <Progress
                  label="Completion"
                  value={p.progress ?? 0}
                  valueLabel={`${p.progress ?? 0}%`}
                  tone={p.status === "At risk" ? "warning" : p.progress === 100 ? "success" : "brand"}
                />
                <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    {p.lead ? <Avatar name={p.lead} size="xs" /> : null}
                    {p.lead ?? "Unassigned"}
                  </span>
                  <span className="font-medium text-foreground tabular-nums">{p.budget ? money(p.budget) : p.due}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState className="py-12" icon={<SearchIcon />} title="No matching projects" description="Clear filters or try a different search." />
        </Card>
      )}
    </section>
  );
}
