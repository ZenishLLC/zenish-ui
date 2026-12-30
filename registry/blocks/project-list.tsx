"use client";

import { LayoutGridIcon, ListIcon, PlusIcon, SearchIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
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

export type NewProject = { title: string; client: string; lead: string };

export type ProjectListProps = ComponentProps<"section"> & {
  heading?: string;
  loading?: boolean;
  projects?: ProjectRecord[];
  /** Saves the project and returns its page. Leave out to hide the button. */
  onCreate?: (project: NewProject) => Promise<{ href: string }>;
};

const defaultProjects: ProjectRecord[] = [
  { title: "Transit fare cards", client: "Cascadia Metro", status: "Active", href: "#proj-1", lead: "Nora Hayes", progress: 74, due: "Jun 18", budget: 92000 },
  { title: "Patient intake portal", client: "Birchwood Health", status: "At risk", href: "#proj-2", lead: "Ravi Patel", progress: 48, due: "May 29", budget: 64000 },
  { title: "Warehouse stock count", client: "Harborline Freight", status: "Active", href: "#proj-3", lead: "Devon Brooks", progress: 86, due: "Jun 4", budget: 78500 },
  { title: "Shop checkout refresh", client: "Marlow Kitchen", status: "Review", href: "#proj-4", lead: "Claire Lin", progress: 94, due: "May 20", budget: 51000 },
  { title: "Energy use reports", client: "Redwood Energy", status: "Active", href: "#proj-5", lead: "Sam Osei", progress: 62, due: "Jul 9", budget: 118000 },
  { title: "New customer sign-up", client: "Northwind Capital", status: "At risk", href: "#proj-6", lead: "Hannah Cho", progress: 35, due: "Jun 1", budget: 84000 },
  { title: "Field inspection app", client: "Solstice Civil", status: "Paused", href: "#proj-7", lead: "Callum Reid", progress: 22, due: "Aug 15", budget: 46000 },
  { title: "Annual report website", client: "Vesper Foundation", status: "Completed", href: "#proj-8", lead: "Mina Sato", progress: 100, due: "May 2", budget: 28000 },
];

const tones: Record<string, "success" | "warning" | "brand" | "destructive"> = { Completed: "success", "At risk": "destructive", Review: "warning", Active: "brand" };
const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function ProjectList({
  heading = "Projects",
  loading = false,
  projects: provided = defaultProjects,
  onCreate,
  className,
  ...rest
}: ProjectListProps) {
  const [rows, setRows] = useState<ProjectRecord[]>(provided);
  const [statuses, setStatuses] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"table" | "cards">("table");
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<NewProject>({ title: "", client: "", lead: provided[0]?.lead ?? "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const search = query.trim().toLowerCase();
  const leads = [...new Set(provided.flatMap((item) => item.lead ?? []))];
  const shown = rows.filter((item) => (!statuses.length || statuses.includes(item.status)) && `${item.title} ${item.client} ${item.lead ?? ""} ${item.status}`.toLowerCase().includes(search));
  const empty = <EmptyState title="No projects match" description="Try another name, or clear the filters." />;

  const columns: Column<ProjectRecord>[] = [
    {
      id: "title",
      header: "Project",
      sort: (item) => item.title,
      cell: (item) => (
        <a href={item.href} className="block py-2.5 underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-ring">
          <span className="block text-sm font-medium">{item.title}</span>
          <span className="block text-muted-foreground">{item.client}</span>
        </a>
      ),
    },
    {
      id: "lead",
      header: "Lead",
      sort: (item) => item.lead ?? "",
      className: "hidden md:table-cell",
      cell: (item) => <span className="text-muted-foreground">{item.lead ?? "Nobody yet"}</span>,
    },
    { id: "status", header: "Status", sort: (item) => item.status, cell: (item) => <Badge dot tone={tones[item.status] ?? "neutral"} className="text-[13px]">{item.status}</Badge> },
    {
      id: "progress",
      header: "Done",
      sort: (item) => item.progress ?? 0,
      className: "hidden w-44 sm:table-cell",
      cell: (item) => (
        <span className="flex items-center gap-3">
          <Progress value={item.progress ?? 0} size="sm" aria-label={`${item.title}, done`} />
          <span className="w-9 text-end text-muted-foreground tabular-nums">{item.progress ?? 0}%</span>
        </span>
      ),
    },
    {
      id: "due",
      header: "Due",
      numeric: true,
      // Any year works, because it only puts the days in order.
      sort: (item) => Date.parse(`${item.due}, 2028`) || 0,
      className: "hidden lg:table-cell",
      cell: (item) => <span className="text-muted-foreground">{item.due ?? "Not set"}</span>,
    },
    { id: "budget", header: "Budget", numeric: true, sort: (item) => item.budget ?? 0, className: "hidden sm:table-cell", cell: (item) => (item.budget ? money(item.budget) : "Not set") },
  ];

  async function create() {
    const project = { ...draft, title: draft.title.trim(), client: draft.client.trim() };
    if (!onCreate || busy || !project.title || !project.client) return;
    setBusy(true);
    setError("");
    try {
      const { href } = await onCreate(project);
      setRows((prev) => [{ ...project, href, status: "Active", progress: 0 }, ...prev]);
      setDraft({ ...draft, title: "", client: "" });
      setOpen(false);
      setNotice(`Created ${project.title}.`);
    } catch {
      setError("The project was not created. Try again in a minute.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      data-slot="project-list"
      className={cn("mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10", className)}
      {...rest}
    >
      <p role="status" className="sr-only">
        {notice}
      </p>

      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
        {onCreate ? (
          <Dialog
            open={open}
            onOpenChange={(next) => {
              setOpen(next);
              setError("");
            }}
          >
            <DialogTrigger render={<Button />}>
              <PlusIcon /> New project
            </DialogTrigger>
            <DialogContent className="max-w-sm">
              <form
                method="post"
                onSubmit={(event) => {
                  event.preventDefault();
                  void create();
                }}
              >
                <DialogHeader>
                  <DialogTitle>New project</DialogTitle>
                  <DialogDescription>You can add dates and a budget later.</DialogDescription>
                </DialogHeader>
                <DialogBody>
                  <Field label="Project name">
                    <Input autoFocus required placeholder="Spring catalog" value={draft.title} onValueChange={(title) => setDraft({ ...draft, title })} />
                  </Field>
                  <Field label="Client">
                    <Input required placeholder="Harborline Freight" value={draft.client} onValueChange={(client) => setDraft({ ...draft, client })} />
                  </Field>
                  <Field label="Lead">
                    <Select aria-label="Lead" value={draft.lead} onValueChange={(lead) => lead && setDraft({ ...draft, lead })} options={leads.map((name) => ({ value: name, label: name }))} />
                  </Field>
                  {error ? <p role="alert" className="text-[13px] text-destructive">{error}</p> : null}
                </DialogBody>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit" loading={busy} disabled={!draft.title.trim() || !draft.client.trim()}>Create project</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        ) : null}
      </header>

      <div className="-mb-2 flex flex-wrap items-center gap-2.5">
        <FilterChips
          aria-label="Show status"
          className="-m-1"
          value={statuses}
          onValueChange={setStatuses}
          options={[...new Set(rows.map((item) => item.status))].map((status) => ({ value: status, label: status, count: rows.filter((item) => item.status === status).length }))}
        />
        <div className="flex w-full items-center gap-2.5 lg:ms-auto lg:w-auto">
          <InputGroup leading={<SearchIcon />} className="min-w-0 flex-1 lg:w-56">
            <Input type="search" aria-label="Find a project" placeholder="Find a project" value={query} onValueChange={setQuery} />
          </InputGroup>
          <SegmentedControl
            aria-label="View"
            value={view}
            onValueChange={setView}
            options={[
              { value: "table", label: null, icon: <ListIcon />, "aria-label": "List" },
              { value: "cards", label: null, icon: <LayoutGridIcon />, "aria-label": "Cards" },
            ]}
          />
        </div>
      </div>

      {view === "table" ? (
        <DataTable rows={shown} loading={loading} columns={columns} getId={(item) => item.href} pageSize={8} empty={empty} className="shadow-xs [--pad:1.25rem]" />
      ) : shown.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((item) => (
            <li key={item.href}>
              <Card className="h-full">
                <CardContent className="flex flex-1 flex-col">
                  <a href={item.href} className="font-medium underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-ring">{item.title}</a>
                  <p className="text-[13px] text-muted-foreground">{item.client}</p>
                  <Progress className="mt-6" label={<Badge dot tone={tones[item.status] ?? "neutral"} className="text-[13px]">{item.status}</Badge>} value={item.progress ?? 0} />
                  <p className="mt-4 flex justify-between gap-4 text-[13px] text-muted-foreground">
                    <span className="truncate">{item.lead ?? "Nobody yet"}</span>
                    <span className="shrink-0 tabular-nums">{item.due ? `Due ${item.due}` : "No date"}</span>
                  </p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <Card>{empty}</Card>
      )}
    </section>
  );
}
