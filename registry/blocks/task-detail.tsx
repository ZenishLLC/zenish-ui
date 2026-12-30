"use client";

import {
  CalendarIcon,
  CheckCircle2Icon,
  CircleIcon,
  DownloadIcon,
  FileTextIcon,
  PaperclipIcon,
  PlusIcon,
  SendIcon,
  TagIcon,
} from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { InlineEdit } from "@/components/ui/inline-edit";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type TaskSubtask = { id: string; title: string; done: boolean };
export type TaskEntry = { id: string; kind: "comment" | "activity"; author: string; time: string; body: string };
export type TaskState = {
  code?: string;
  title: string;
  owner: string;
  notes: string;
  done: boolean;
  status?: "Backlog" | "In progress" | "In review" | "Done";
  priority?: "Urgent" | "High" | "Medium" | "Low";
  due?: string;
  sprint?: string;
  estimate?: string;
  labels?: string[];
  subtasks?: TaskSubtask[];
};

export type TaskDetailProps = Omit<
  ComponentProps<"section">,
  "heading" | "owners" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  owners?: string[];
  value?: TaskState;
  defaultValue?: TaskState;
  onValueChange?: (next: TaskState) => void;
};

const defaultOwners = ["Priya Nair", "Hannah Cho", "Devon Brooks", "Sam Osei", "Claire Lin"];

const defaultSubtasks: TaskSubtask[] = [
  { id: "st-1", title: "Reproduce PKCE verifier mismatch in Safari 18", done: true },
  { id: "st-2", title: "Persist state cookie with SameSite=Lax across redirect", done: true },
  { id: "st-3", title: "Add regression spec in Playwright WebKit suite", done: true },
  { id: "st-4", title: "Verify enterprise SAML fallback path", done: false },
  { id: "st-5", title: "Update auth troubleshooting guide", done: false },
];

const initialFeed: TaskEntry[] = [
  { id: "f1", kind: "activity", author: "Hannah Cho", time: "Yesterday, 14:10", body: "moved this issue from Backlog to In progress." },
  {
    id: "f2",
    kind: "comment",
    author: "Priya Nair",
    time: "Yesterday, 16:45",
    body: "Confirmed the loop only happens when ITP strips the third-party callback cookie after an IdP hop. Moving the state token to a first-party SameSite=Lax cookie clears it cleanly.",
  },
  { id: "f3", kind: "activity", author: "Devon Brooks", time: "Today, 09:20", body: "attached safari-har-trace.json and added the Auth label." },
  {
    id: "f4",
    kind: "comment",
    author: "Sam Osei",
    time: "Today, 10:05",
    body: "Tested the staging build on iOS Safari and macOS Safari. Single sign-on completes on the first hop now. Ready to sign off once the SAML fallback check passes.",
  },
];

const attachments = [
  { name: "safari-har-trace.json", size: "184 KB", kind: "JSON" },
  { name: "pkce-redirect-flow.svg", size: "42 KB", kind: "Diagram" },
  { name: "idp-callback-headers.txt", size: "12 KB", kind: "Log" },
];

const defaultTask: TaskState = {
  code: "ALD-136",
  title: "Fix SSO callback loop on Safari",
  owner: "Priya Nair",
  notes:
    "Enterprise workspaces using SAML or OIDC encounter a repeated redirect loop on Safari 18 when returning from the identity provider. Persist the short-lived PKCE verifier on our first-party domain and cover the flow with an automated WebKit test.",
  done: false,
  status: "In progress",
  priority: "Urgent",
  due: "May 14, 2027",
  sprint: "Sprint 19",
  estimate: "5 points",
  labels: ["Auth", "Safari", "Security"],
  subtasks: defaultSubtasks,
};

export function TaskDetail({
  heading = "Alder Systems",
  owners = defaultOwners,
  value,
  defaultValue = defaultTask,
  onValueChange,
  className,
  ...rest
}: TaskDetailProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [subtasks, setSubtasks] = useState<TaskSubtask[]>(current.subtasks ?? defaultSubtasks);
  const [newSubtask, setNewSubtask] = useState("");
  const [feed, setFeed] = useState<TaskEntry[]>(initialFeed);
  const [feedTab, setFeedTab] = useState<"all" | "comment" | "activity">("all");
  const [comment, setComment] = useState("");
  const [notice, setNotice] = useState("");

  const doneCount = subtasks.filter((s) => s.done).length;
  const pct = subtasks.length ? Math.round((doneCount / subtasks.length) * 100) : 0;

  function toggleSubtask(id: string, done: boolean) {
    const next = subtasks.map((s) => (s.id === id ? { ...s, done } : s));
    setSubtasks(next);
    change({ ...current, subtasks: next });
  }

  function addSubtask() {
    const title = newSubtask.trim();
    if (!title) return;
    const next = [...subtasks, { id: `st-${Date.now()}`, title, done: false }];
    setSubtasks(next);
    change({ ...current, subtasks: next });
    setNewSubtask("");
    setNotice(`Added subtask ${title}.`);
  }

  function postComment() {
    const body = comment.trim();
    if (!body) return;
    setFeed((prev) => [...prev, { id: `c-${Date.now()}`, kind: "comment", author: "You", time: "Just now", body }]);
    setComment("");
    setNotice("Comment posted.");
  }

  const visibleFeed = feed.filter((item) => feedTab === "all" || item.kind === feedTab);

  return (
    <section
      data-slot="task-detail"
      className={cn("min-h-dvh w-full bg-background text-sm [overflow-wrap:anywhere]", className)}
      {...rest}
    >
      <p role="status" className="sr-only">
        {notice}
      </p>

      <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background/90 px-4 py-3 backdrop-blur-lg sm:px-6">
        <Breadcrumb
          items={[
            { label: heading, href: "#workspace" },
            { label: current.sprint ?? "Sprint 19", href: "#sprint" },
            { label: current.code ?? "ALD-136" },
          ]}
        />
        <Button
          size="sm"
          variant={current.done ? "secondary" : "primary"}
          onClick={() => {
            const nextDone = !current.done;
            change({ ...current, done: nextDone, status: nextDone ? "Done" : "In progress" });
            setNotice(nextDone ? "Task marked complete." : "Task reopened.");
          }}
        >
          {current.done ? <CheckCircle2Icon className="text-success" /> : <CircleIcon />}
          {current.done ? "Completed" : "Mark complete"}
        </Button>
      </header>

      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {/* Main content column */}
        <div className="flex min-w-0 flex-col gap-6">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge tone="outline" className="font-mono">{current.code ?? "ALD-136"}</Badge>
              <Badge tone={current.done ? "success" : "brand"} dot>
                {current.done ? "Done" : current.status ?? "In progress"}
              </Badge>
            </div>
            <InlineEdit
              className="text-2xl font-medium tracking-tight [&>span]:whitespace-normal"
              aria-label="Task title"
              value={current.title}
              onSave={(title) => {
                change({ ...current, title });
                setNotice("Updated task title.");
              }}
            />
          </div>

          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                aria-label="Task description"
                rows={4}
                value={current.notes}
                onChange={(event) => change({ ...current, notes: event.target.value })}
              />
            </CardContent>
          </Card>

          {/* Subtasks */}
          <Card>
            <CardHeader>
              <CardTitle>Subtasks</CardTitle>
              <div data-slot="card-action" className="text-xs text-muted-foreground tabular-nums">
                {doneCount} of {subtasks.length} done
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Progress value={pct} size="sm" aria-label="Subtask completion" />
              <ul className="flex flex-col gap-2.5">
                {subtasks.map((sub) => (
                  <li key={sub.id} className="flex items-start gap-2.5">
                    <Checkbox checked={sub.done} onCheckedChange={(checked) => toggleSubtask(sub.id, !!checked)}>
                      <span className={cn(sub.done && "text-muted-foreground line-through")}>{sub.title}</span>
                    </Checkbox>
                  </li>
                ))}
              </ul>
              <form
                method="post"
                className="flex gap-2 border-t border-border pt-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  addSubtask();
                }}
              >
                <Input
                  aria-label="Add a subtask"
                  placeholder="Add a subtask..."
                  value={newSubtask}
                  onValueChange={setNewSubtask}
                />
                <Button type="submit" variant="outline" size="sm" disabled={!newSubtask.trim()}>
                  <PlusIcon /> Add
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Attachments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PaperclipIcon className="size-4 text-muted-foreground" aria-hidden />
                Attachments
              </CardTitle>
              <div data-slot="card-action">
                <Badge size="sm">{attachments.length}</Badge>
              </div>
            </CardHeader>
            <CardContent className="grid gap-2 sm:grid-cols-3">
              {attachments.map((file) => (
                <button
                  key={file.name}
                  type="button"
                  onClick={() => setNotice(`Downloaded ${file.name}.`)}
                  className="flex items-center gap-2.5 rounded-xl border border-border bg-tray/60 p-2.5 text-start transition-colors hover:bg-accent"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-card text-muted-foreground ring-1 ring-border">
                    <FileTextIcon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{file.name}</p>
                    <p className="text-[11px] text-muted-foreground tabular-nums">{file.kind} · {file.size}</p>
                  </div>
                  <DownloadIcon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Activity & Comments */}
          <Card>
            <CardHeader>
              <CardTitle>Activity</CardTitle>
              <div data-slot="card-action">
                <SegmentedControl
                  size="sm"
                  aria-label="Filter activity"
                  value={feedTab}
                  onValueChange={(next) => setFeedTab(next as "all" | "comment" | "activity")}
                  options={[
                    { value: "all", label: "All" },
                    { value: "comment", label: "Comments" },
                    { value: "activity", label: "History" },
                  ]}
                />
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <ol className="flex flex-col gap-3">
                {visibleFeed.map((entry) =>
                  entry.kind === "comment" ? (
                    <li key={entry.id} className="rounded-xl border border-border bg-tray/50 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-[13px] font-medium">
                          <Avatar name={entry.author} size="xs" />
                          {entry.author}
                        </span>
                        <span className="text-xs text-muted-foreground tabular-nums">{entry.time}</span>
                      </div>
                      <p className="mt-2 text-[13px]/5.5 text-foreground/90">{entry.body}</p>
                    </li>
                  ) : (
                    <li key={entry.id} className="flex flex-wrap items-center gap-2 px-1 text-xs text-muted-foreground">
                      <Avatar name={entry.author} size="xs" />
                      <span>
                        <span className="font-medium text-foreground">{entry.author}</span> {entry.body}
                      </span>
                      <span className="ms-auto tabular-nums">{entry.time}</span>
                    </li>
                  ),
                )}
              </ol>

              <form
                method="post"
                className="flex flex-col gap-2 border-t border-border pt-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  postComment();
                }}
              >
                <Textarea
                  aria-label="Write a comment"
                  rows={2}
                  placeholder="Leave an update or mention a teammate..."
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                />
                <div className="flex justify-end">
                  <Button type="submit" size="sm" disabled={!comment.trim()}>
                    <SendIcon /> Comment
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Properties rail */}
        <aside aria-label="Task properties" className="flex flex-col gap-4">
          <Card variant="tray" className="gap-2 p-2">
            <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
              <h2 className="mb-3.5 text-xs font-medium text-muted-foreground">Properties</h2>
              <div className="flex flex-col gap-3.5">
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">Status</span>
                  <Select
                    aria-label="Task status"
                    value={current.status ?? "In progress"}
                    onValueChange={(status) => status && change({ ...current, status: status as TaskState["status"], done: status === "Done" })}
                    options={["Backlog", "In progress", "In review", "Done"].map((s) => ({ value: s, label: s }))}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">Priority</span>
                  <Select
                    aria-label="Task priority"
                    value={current.priority ?? "Urgent"}
                    onValueChange={(priority) => priority && change({ ...current, priority: priority as TaskState["priority"] })}
                    options={["Urgent", "High", "Medium", "Low"].map((p) => ({ value: p, label: p }))}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">Assignee</span>
                  <Select
                    aria-label="Task assignee"
                    value={current.owner}
                    onValueChange={(owner) => owner && change({ ...current, owner })}
                    options={owners.map((name) => ({ value: name, label: name }))}
                  />
                </div>
                <dl className="grid grid-cols-[6rem_1fr] gap-y-2.5 border-t border-border pt-3 text-xs">
                  <dt className="flex items-center gap-1.5 text-muted-foreground"><CalendarIcon className="size-3.5" aria-hidden /> Due date</dt>
                  <dd className="text-end font-medium text-destructive tabular-nums">{current.due ?? "May 14, 2027"}</dd>
                  <dt className="text-muted-foreground">Sprint</dt>
                  <dd className="text-end font-medium">{current.sprint ?? "Sprint 19"}</dd>
                  <dt className="text-muted-foreground">Estimate</dt>
                  <dd className="text-end font-medium tabular-nums">{current.estimate ?? "5 points"}</dd>
                </dl>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
              <h2 className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <TagIcon className="size-3.5" aria-hidden /> Labels
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(current.labels ?? ["Auth", "Safari", "Security"]).map((label) => (
                  <Badge key={label} tone="neutral">{label}</Badge>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
              <h2 className="mb-2.5 text-xs font-medium text-muted-foreground">Watchers</h2>
              <div className="flex flex-wrap gap-2">
                {owners.slice(0, 4).map((person) => (
                  <span key={person} className="inline-flex items-center gap-1.5 rounded-full bg-tray py-0.5 ps-0.5 pe-2 text-xs">
                    <Avatar name={person} size="xs" />
                    {person.split(" ")[0]}
                  </span>
                ))}
              </div>
            </div>
          </Card>
        </aside>
      </div>
    </section>
  );
}
