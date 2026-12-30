"use client";

import { type ComponentProps, type ReactNode, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { InlineEdit } from "@/components/ui/inline-edit";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type TaskSubtask = { id: string; title: string; done: boolean };
export type TaskEntry = { id: string; kind: "comment" | "activity"; author: string; time: string; body: string };
export type TaskFile = { name: string; size: string; href: string };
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

export type TaskDetailProps = Omit<ComponentProps<"section">, "value" | "defaultValue"> & {
  /** Where the task lives. The first step of the path at the top. */
  heading?: string;
  owners?: string[];
  files?: TaskFile[];
  entries?: TaskEntry[];
  value?: TaskState;
  defaultValue?: TaskState;
  onValueChange?: (next: TaskState) => void;
  /** Saves a comment. Throw when it fails. */
  onComment?: (text: string) => void | Promise<void>;
};

const defaultOwners = ["Priya Nair", "Hannah Cho", "Devon Brooks", "Sam Osei", "Claire Lin"];
const defaultFiles: TaskFile[] = [
  { name: "address-form.pdf", size: "184 KB", href: "#file-form" },
  { name: "customer-emails.csv", size: "42 KB", href: "#file-emails" },
];
const defaultEntries: TaskEntry[] = [
  { id: "f1", kind: "activity", author: "Hannah Cho", time: "Monday", body: "moved this to In progress" },
  { id: "f2", kind: "comment", author: "Priya Nair", time: "Monday", body: "The warehouse prints labels at 4 PM, so that is our cutoff. Before then we can change the address without calling anyone." },
  { id: "f3", kind: "activity", author: "Devon Brooks", time: "9:20 AM", body: "added customer-emails.csv" },
  { id: "f4", kind: "comment", author: "Sam Osei", time: "10:05 AM", body: "I tried it on my phone and it took ten seconds. Once the confirmation email shows the new address, I am happy to release it." },
];
const defaultTask: TaskState = {
  code: "SHOP-136",
  title: "Let customers fix their delivery address",
  owner: "Priya Nair",
  notes: "People notice a wrong address right after they order, then write to support. Let them change it from the order page until the label is printed.",
  done: false,
  status: "In progress",
  priority: "High",
  due: "May 14",
  sprint: "Spring release",
  estimate: "3 days",
  labels: ["Orders", "Support"],
  subtasks: [
    { id: "st-1", title: "Agree on a cutoff with the warehouse", done: true },
    { id: "st-2", title: "Add the form to the order page", done: true },
    { id: "st-3", title: "Send a new confirmation email", done: false },
    { id: "st-4", title: "Update the help page", done: false },
  ],
};
const quiet = "border-transparent bg-transparent shadow-none hover:bg-accent";

function Property({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid min-h-8 grid-cols-[5.5rem_minmax(0,1fr)] items-center">
      <dt className="text-[13px] text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function TaskDetail({
  heading = "Online shop",
  owners = defaultOwners,
  files = defaultFiles,
  entries = defaultEntries,
  value,
  defaultValue = defaultTask,
  onValueChange,
  onComment,
  className,
  ...rest
}: TaskDetailProps) {
  const [task, change] = useAgentValue(value, defaultValue, onValueChange);
  const [subtask, setSubtask] = useState("");
  const [feed, setFeed] = useState(entries);
  const [show, setShow] = useState<"all" | "comment">("all");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const subtasks = task.subtasks ?? [];
  const update = (part: Partial<TaskState>) => change({ ...task, ...part });

  function addSubtask() {
    const title = subtask.trim();
    if (!title) return;
    update({ subtasks: [...subtasks, { id: `st-${Date.now()}`, title, done: false }] });
    setSubtask("");
    setNotice(`Added ${title}.`);
  }

  async function post() {
    const body = comment.trim();
    if (!body || busy) return;
    setBusy(true);
    setError("");
    try {
      await onComment?.(body);
      setFeed((prev) => [...prev, { id: `c-${Date.now()}`, kind: "comment", author: "You", time: "Just now", body }]);
      setComment("");
      setNotice("Comment posted.");
    } catch {
      setError("Your comment was not posted. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const pick = (label: string, current: string | undefined, options: string[], save: (next: string) => void) => (
    <Select aria-label={label} className={cn(quiet, "-mx-[11px] w-[calc(100%+22px)]")} value={current ?? null} placeholder="Not set" onValueChange={(next) => next && save(next)} options={options.map((name) => ({ value: name, label: name }))} />
  );

  return (
    <section data-slot="task-detail" className={cn("mx-auto w-full max-w-5xl px-4 py-5 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-6", className)} {...rest}>
      <p role="status" className="sr-only">{notice}</p>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumb items={[{ label: heading, href: "#workspace" }, ...(task.sprint ? [{ label: task.sprint, href: "#sprint" }] : []), { label: task.code ?? "Task" }]} />
        <Button
          variant={task.done ? "outline" : "primary"}
          onClick={() => {
            update({ done: !task.done, status: task.done ? "In progress" : "Done" });
            setNotice(task.done ? "The task is open again." : "The task is done.");
          }}
        >
          {task.done ? "Reopen" : "Mark as done"}
        </Button>
      </header>

      <div className="mt-8 grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_17rem] lg:grid-rows-[auto_1fr]">
        <div className="min-w-0">
          <h1>
            <InlineEdit className="text-2xl font-medium tracking-tight [&>span]:whitespace-normal" aria-label="Task title" value={task.title} onSave={(title) => update({ title })} />
          </h1>
          <Textarea aria-label="Description" rows={2} className={cn(quiet, "-mx-[11px] mt-1.5 w-[calc(100%+22px)] text-[15px]/6 text-foreground/85")} placeholder="Add a description" value={task.notes} onChange={(event) => update({ notes: event.target.value })} />
        </div>

        <div className="min-w-0 lg:row-start-2">
          <section aria-label="Steps">
            <h2 className="flex items-baseline justify-between text-base font-medium">
              Steps
              <span className="text-[13px] font-normal text-muted-foreground tabular-nums">{subtasks.filter((item) => item.done).length} of {subtasks.length} done</span>
            </h2>
            <ul className="mt-2 divide-y divide-border border-y border-border">
              {subtasks.map((item) => (
                <li key={item.id} className="py-2.5">
                  <Checkbox checked={item.done} onCheckedChange={(done) => update({ subtasks: subtasks.map((other) => (other.id === item.id ? { ...other, done } : other)) })}>
                    <span className={cn("transition-colors", item.done && "text-muted-foreground")}>{item.title}</span>
                  </Checkbox>
                </li>
              ))}
            </ul>
            <form
              method="post"
              className="mt-3 flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                addSubtask();
              }}
            >
              <Input aria-label="Add a subtask" placeholder="Add a step" value={subtask} onValueChange={setSubtask} />
              <Button type="submit" variant="outline" disabled={!subtask.trim()}>Add</Button>
            </form>
          </section>

          {files.length ? (
            <section aria-label="Files" className="mt-9">
              <h2 className="text-base font-medium">Files</h2>
              <ul className="mt-2 divide-y divide-border border-y border-border">
                {files.map((file) => (
                  <li key={file.name}>
                    <a href={file.href} download className="flex justify-between gap-4 py-2.5 underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                      <span className="min-w-0 truncate">{file.name}</span>
                      <span className="shrink-0 text-[13px] text-muted-foreground tabular-nums">{file.size}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section aria-label="Activity" className="mt-9">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-base font-medium">Activity</h2>
              <SegmentedControl
                size="sm"
                aria-label="Show"
                value={show}
                onValueChange={setShow}
                options={[
                  { value: "all", label: "Everything" },
                  { value: "comment", label: "Comments" },
                ]}
              />
            </div>
            <ol className="mt-4 grid gap-5">
              {feed.filter((entry) => show === "all" || entry.kind === show).map((entry) => (
                <li key={entry.id} className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] gap-x-3">
                  <Avatar name={entry.author} size="sm" />
                  <p className="self-center text-[13px] text-muted-foreground">
                    <span className="font-medium text-foreground">{entry.author}</span> {entry.kind === "activity" ? entry.body : null}
                  </p>
                  <span className="self-center text-xs text-muted-foreground tabular-nums">{entry.time}</span>
                  {entry.kind === "comment" ? <p className="col-span-2 col-start-2 mt-1 text-pretty">{entry.body}</p> : null}
                </li>
              ))}
            </ol>
            <form
              method="post"
              className="mt-6 grid gap-2.5 sm:ps-9"
              onSubmit={(event) => {
                event.preventDefault();
                void post();
              }}
            >
              <Textarea aria-label="Write a comment" rows={2} readOnly={busy} placeholder="Write a comment" value={comment} onChange={(event) => setComment(event.target.value)} />
              <div className="flex items-center justify-end gap-3">
                {error ? <p role="alert" className="me-auto text-[13px] text-destructive">{error}</p> : null}
                <Button type="submit" variant="outline" loading={busy} disabled={!comment.trim()}>Comment</Button>
              </div>
            </form>
          </section>
        </div>

        <aside aria-label="Details" className="max-lg:row-start-2 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <Card>
            <dl className="px-(--pad) py-3">
              <Property label="Status">{pick("Status", task.status, ["Backlog", "In progress", "In review", "Done"], (status) => update({ status: status as TaskState["status"], done: status === "Done" }))}</Property>
              <Property label="Owner">{pick("Owner", task.owner, owners, (owner) => update({ owner }))}</Property>
              <Property label="Priority">{pick("Priority", task.priority, ["Urgent", "High", "Medium", "Low"], (priority) => update({ priority: priority as TaskState["priority"] }))}</Property>
              {task.due ? <Property label="Due">{task.due}</Property> : null}
              {task.estimate ? <Property label="Estimate">{task.estimate}</Property> : null}
              {task.labels?.length ? <Property label="Labels">{task.labels.join(", ")}</Property> : null}
            </dl>
          </Card>
        </aside>
      </div>
    </section>
  );
}
