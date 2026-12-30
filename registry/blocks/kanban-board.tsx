"use client";

import {
  ArrowDownIcon,
  ArrowUpIcon,
  CalendarIcon,
  ChevronDownIcon,
  GripVerticalIcon,
  MessageSquareIcon,
  PlusIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import { type ComponentProps, type PointerEvent as ReactPointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, InputGroup } from "@/components/ui/input";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { Select } from "@/components/ui/select";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type KanbanPriority = "Urgent" | "High" | "Medium" | "Low";
export type KanbanTask = {
  id: string;
  code?: string;
  title: string;
  owner: string;
  stage: string;
  labels?: string[];
  due?: string;
  overdue?: boolean;
  comments?: number;
  priority?: KanbanPriority;
};
export type KanbanBoardProps = Omit<
  ComponentProps<"section">,
  "heading" | "stages" | "limits" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  sprint?: string;
  stages?: string[];
  limits?: Record<string, number>;
  value?: KanbanTask[];
  defaultValue?: KanbanTask[];
  onValueChange?: (next: KanbanTask[]) => void;
};

const defaultStages = ["Backlog", "In progress", "In review", "Done"];
const defaultLimits: Record<string, number> = { Backlog: 6, "In progress": 4, "In review": 3 };
const defaultTasks: KanbanTask[] = [
  { id: "ald-141", code: "ALD-141", title: "Audit webhook retry backoff window", owner: "Hannah Cho", stage: "Backlog", labels: ["API", "Reliability"], due: "May 19", comments: 4, priority: "High" },
  { id: "ald-142", code: "ALD-142", title: "Add CSV export to audit log view", owner: "Devon Brooks", stage: "Backlog", labels: ["Web"], due: "May 21", comments: 2, priority: "Medium" },
  { id: "ald-143", code: "ALD-143", title: "Document seat proration rules", owner: "Claire Lin", stage: "Backlog", labels: ["Docs", "Billing"], due: "May 22", comments: 1, priority: "Low" },
  { id: "ald-136", code: "ALD-136", title: "Fix SSO callback loop on Safari", owner: "Priya Nair", stage: "In progress", labels: ["Auth"], due: "May 14", overdue: true, comments: 7, priority: "Urgent" },
  { id: "ald-137", code: "ALD-137", title: "Stream usage deltas to billing cache", owner: "Sam Osei", stage: "In progress", labels: ["Billing", "API"], due: "May 15", comments: 5, priority: "High" },
  { id: "ald-138", code: "ALD-138", title: "Keyboard reorder on project lists", owner: "Devon Brooks", stage: "In progress", labels: ["Web", "A11y"], due: "May 16", comments: 3, priority: "Medium" },
  { id: "ald-133", code: "ALD-133", title: "Rotate signing keys with zero downtime", owner: "Hannah Cho", stage: "In review", labels: ["Security"], due: "May 14", comments: 9, priority: "High" },
  { id: "ald-134", code: "ALD-134", title: "Tighten empty-state spacing on mobile", owner: "Claire Lin", stage: "In review", labels: ["Design", "Mobile"], due: "May 15", comments: 4, priority: "Medium" },
  { id: "ald-129", code: "ALD-129", title: "Migrate invoices to ledger v2", owner: "Sam Osei", stage: "Done", labels: ["Billing"], due: "May 12", comments: 6, priority: "High" },
  { id: "ald-130", code: "ALD-130", title: "Cache workspace avatars at the edge", owner: "Priya Nair", stage: "Done", labels: ["Perf"], due: "May 11", comments: 2, priority: "Low" },
  { id: "ald-131", code: "ALD-131", title: "Ship team seat warnings at 90%", owner: "Devon Brooks", stage: "Done", labels: ["Web", "Billing"], due: "May 12", comments: 3, priority: "Medium" },
];

const priorityDot: Record<KanbanPriority, string> = {
  Urgent: "bg-destructive",
  High: "bg-chart-3",
  Medium: "bg-brand",
  Low: "bg-muted-foreground/45",
};

/** Puts a card before another one, or last when `before` is null. Naming the neighbor keeps the result right while filters hide cards. */
function moveTaskTo(list: KanbanTask[], id: string, stage: string, before: string | null = null): KanbanTask[] {
  const item = list.find((task) => task.id === id);
  if (!item) return list;
  const rest = list.filter((task) => task.id !== id);
  const at = before ? rest.findIndex((task) => task.id === before) : -1;
  const end = at === -1 ? rest.length : at;
  return [...rest.slice(0, end), { ...item, stage }, ...rest.slice(end)];
}

/** What a card shows, shared by the card and the copy that follows the pointer. */
function CardFace({ task, action }: { task: KanbanTask; action?: ReactNode }) {
  const priority = task.priority ?? "Medium";
  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span data-grip className="-m-1.5 touch-none p-1.5">
            <GripVerticalIcon className="size-3.5 opacity-45 group-hover/card:opacity-90" aria-hidden />
          </span>
          {task.code ? <span className="font-mono text-[11px]">{task.code}</span> : null}
          <span className={cn("size-1.5 rounded-full", priorityDot[priority])} aria-hidden />
          <span>{priority}</span>
        </div>
        {action}
      </div>
      <p className="text-[13px]/5 font-medium text-foreground">{task.title}</p>
      {task.labels?.length ? (
        <div className="flex flex-wrap gap-1">
          {task.labels.map((label) => (
            <Badge key={label} tone="neutral" size="sm">
              {label}
            </Badge>
          ))}
        </div>
      ) : null}
      <div className="mt-0.5 flex items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
        <div className="flex items-center gap-2.5 tabular-nums">
          {task.due ? (
            <span className={cn("inline-flex items-center gap-1", task.overdue && "font-medium text-destructive")}>
              <CalendarIcon className="size-3" aria-hidden />
              {task.due}
            </span>
          ) : null}
          {task.comments ? (
            <span className="inline-flex items-center gap-1">
              <MessageSquareIcon className="size-3" aria-hidden />
              {task.comments}
              <span className="sr-only">comments</span>
            </span>
          ) : null}
        </div>
        <Avatar size="xs" name={task.owner} />
      </div>
    </>
  );
}

type Press = { id: string; startX: number; startY: number; offsetX: number; offsetY: number; width: number; height: number };
type DragState = Press & { x: number; y: number; stage: string; before: string | null };

export function KanbanBoard({
  heading = "Alder release 4.2",
  sprint = "Sprint 19 · May 11 – May 22",
  stages = defaultStages,
  limits = defaultLimits,
  value,
  defaultValue = defaultTasks,
  onValueChange,
  className,
  ...rest
}: KanbanBoardProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [query, setQuery] = useState("");
  const [person, setPerson] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [mobileStage, setMobileStage] = useState<string>(stages[0] ?? "Backlog");
  const [notice, setNotice] = useState("");
  const [addingStage, setAddingStage] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftOwner, setDraftOwner] = useState("");
  const [draftPriority, setDraftPriority] = useState<KanbanPriority>("Medium");
  const [drag, setDrag] = useState<DragState | null>(null);
  const press = useRef<Press | null>(null);
  const focusAfterMove = useRef<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  const people = Array.from(new Set(current.map((task) => task.owner))).sort();
  const normalized = query.trim().toLowerCase();
  const visible = current.filter((task) => {
    if (person !== "all" && task.owner !== person) return false;
    if (priorityFilter !== "all" && (task.priority ?? "Medium") !== priorityFilter) return false;
    if (!normalized) return true;
    return `${task.code ?? ""} ${task.title} ${task.owner} ${(task.labels ?? []).join(" ")}`.toLowerCase().includes(normalized);
  });

  function commitMove(id: string, stage: string, before: string | null = null) {
    const task = current.find((entry) => entry.id === id);
    if (!task) return;
    const peers = current.filter((entry) => entry.stage === stage);
    const next = peers[peers.findIndex((entry) => entry.id === id) + 1]?.id ?? null;
    const sameStage = task.stage === stage;
    if (sameStage && before === next) return;
    change(moveTaskTo(current, id, stage, before));
    setNotice(sameStage ? `${task.title} reordered in ${stage}` : `${task.title} moved to ${stage}`);
  }

  function nudgeInColumn(id: string, direction: -1 | 1) {
    const task = current.find((entry) => entry.id === id);
    if (!task) return;
    const peers = current.filter((entry) => entry.stage === task.stage);
    const at = peers.findIndex((entry) => entry.id === id);
    if (!peers[at + direction]) return;
    focusAfterMove.current = id;
    change(moveTaskTo(current, id, task.stage, peers[direction < 0 ? at - 1 : at + 2]?.id ?? null));
    setNotice(`${task.title} moved ${direction < 0 ? "up" : "down"} in ${task.stage}`);
  }

  function locateDrop(x: number, y: number, id: string): Pick<DragState, "stage" | "before"> | undefined {
    for (const column of boardRef.current?.querySelectorAll<HTMLElement>("[data-column]") ?? []) {
      const box = column.getBoundingClientRect();
      if (x < box.left || x > box.right || y < box.top - 40 || y > box.bottom + 40) continue;
      const below = [...column.querySelectorAll<HTMLElement>("[data-card-id]")].find((card) => {
        const rect = card.getBoundingClientRect();
        return card.dataset.cardId !== id && y < rect.top + rect.height / 2;
      });
      return { stage: column.dataset.column ?? "", before: below?.dataset.cardId ?? null };
    }
  }

  function startPointer(event: ReactPointerEvent<HTMLDivElement>, id: string) {
    const target = event.target as HTMLElement;
    if (event.button !== 0 || target.closest("button, a, input, [role=menuitem]")) return;
    // A finger anywhere else on the card scrolls the page.
    if (event.pointerType === "touch" && !target.closest("[data-grip]")) return;
    const rect = event.currentTarget.getBoundingClientRect();
    press.current = { id, startX: event.clientX, startY: event.clientY, offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top, width: rect.width, height: rect.height };
  }

  function movePointer(event: ReactPointerEvent<HTMLDivElement>) {
    const from = press.current;
    if (!from) return;
    if (!drag) {
      if (Math.hypot(event.clientX - from.startX, event.clientY - from.startY) < 6) return;
      // The board holds the pointer, because the card itself leaves its column.
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const task = current.find((entry) => entry.id === from.id);
    if (!task) return;
    const drop = locateDrop(event.clientX, event.clientY, from.id) ?? (drag ? { stage: drag.stage, before: drag.before } : { stage: task.stage, before: null });
    setDrag({ ...from, x: event.clientX, y: event.clientY, ...drop });
  }

  function endPointer(commit: boolean) {
    if (commit && drag) commitMove(drag.id, drag.stage, drag.before);
    press.current = null;
    setDrag(null);
  }

  const dragging = drag !== null;
  useEffect(() => {
    if (!dragging) return;
    const cancel = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      press.current = null;
      setDrag(null);
    };
    window.addEventListener("keydown", cancel);
    return () => window.removeEventListener("keydown", cancel);
  }, [dragging]);

  function addCard(stage: string) {
    const title = draftTitle.trim();
    if (!title) return;
    const codes = current.flatMap((task) => /^(.+)-(\d+)$/.exec(task.code ?? "") ?? []);
    const prefix = codes[1];
    const number = Math.max(current.length, ...current.map((task) => Number(/\d+$/.exec(task.code ?? "")?.[0] ?? 0))) + 1;
    const created: KanbanTask = {
      id: `task-${number}`,
      code: prefix ? `${prefix}-${number}` : undefined,
      title,
      owner: draftOwner || people[0] || "Hannah Cho",
      stage,
      priority: draftPriority,
    };
    change([...current, created]);
    setNotice(`${title} added to ${stage}`);
    setDraftTitle("");
    setAddingStage(null);
  }

  const draggedTask = drag ? current.find((entry) => entry.id === drag.id) : null;
  const activeFilters = (query.trim() ? 1 : 0) + (person !== "all" ? 1 : 0) + (priorityFilter !== "all" ? 1 : 0);

  return (
    <section
      data-slot="kanban-board"
      className={cn("flex min-h-dvh w-full flex-col bg-background text-sm [overflow-wrap:anywhere]", className)}
      {...rest}
    >
      <header className="sticky top-0 z-10 border-b border-border bg-background/90 px-4 py-3.5 backdrop-blur-lg sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2.5">
            <h1 className="text-lg font-medium tracking-tight">{heading}</h1>
            <Badge tone="outline">{sprint}</Badge>
            <span className="text-[13px] text-muted-foreground tabular-nums">{visible.length} of {current.length} tasks</span>
          </div>
          <Button
            size="sm"
            onClick={() => {
              setAddingStage(stages[0] ?? "Backlog");
              setMobileStage(stages[0] ?? "Backlog");
              setDraftOwner(people[0] ?? "Hannah Cho");
            }}
          >
            <PlusIcon /> New task
          </Button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <InputGroup leading={<SearchIcon />} className="w-full sm:max-w-60">
            <Input
              type="search"
              aria-label="Filter tasks"
              placeholder="Search tasks or labels"
              value={query}
              onValueChange={setQuery}
            />
          </InputGroup>

          <div role="group" aria-label="Filter by assignee" className="flex max-w-full items-center gap-1 overflow-x-auto py-0.5 [scrollbar-width:none]">
            <button
              type="button"
              aria-pressed={person === "all"}
              onClick={() => setPerson("all")}
              className={cn(
                "inline-flex h-8 shrink-0 items-center rounded-full border px-2.5 text-[13px] font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                person === "all" ? "border-brand/40 bg-brand/10 text-brand" : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              Everyone
            </button>
            {people.map((name) => {
              const on = person === name;
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setPerson(on ? "all" : name)}
                  className={cn(
                    "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border ps-1 pe-2.5 text-[13px] font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                    on ? "border-brand/40 bg-brand/10 text-brand" : "border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Avatar name={name} size="xs" />
                  <span>{name.split(" ")[0]}</span>
                </button>
              );
            })}
          </div>

          <div className="w-34">
            <Select
              size="md"
              aria-label="Filter by priority"
              value={priorityFilter}
              onValueChange={(next) => setPriorityFilter(next ?? "all")}
              options={[
                { value: "all", label: "All priorities" },
                { value: "Urgent", label: "Urgent" },
                { value: "High", label: "High" },
                { value: "Medium", label: "Medium" },
                { value: "Low", label: "Low" },
              ]}
            />
          </div>

          {activeFilters > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setQuery("");
                setPerson("all");
                setPriorityFilter("all");
              }}
            >
              <XIcon /> Clear
            </Button>
          ) : null}
        </div>

        <div className="mt-3 flex gap-1 overflow-x-auto [scrollbar-width:none] md:hidden" role="group" aria-label="Board columns">
          {stages.map((stage) => {
            const count = visible.filter((task) => task.stage === stage).length;
            const active = mobileStage === stage;
            return (
              <button
                key={stage}
                type="button"
                aria-pressed={active}
                onClick={() => setMobileStage(stage)}
                className={cn(
                  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                  active ? "bg-primary text-primary-foreground" : "bg-tray text-muted-foreground",
                )}
              >
                {stage}
                <span className="text-xs opacity-75 tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>
      </header>

      <p role="status" className="sr-only">
        {notice}
      </p>

      <div
        ref={boardRef}
        onPointerMove={movePointer}
        onPointerUp={() => endPointer(true)}
        onPointerCancel={() => endPointer(false)}
        className={cn("grid flex-1 gap-3 p-4 sm:p-5 md:grid-cols-2 lg:grid-cols-4", dragging && "cursor-grabbing")}
      >
        {stages.map((stage) => {
          const allInStage = current.filter((task) => task.stage === stage);
          const tasks = visible.filter((task) => task.stage === stage);
          const limit = limits[stage];
          const overLimit = limit !== undefined && allInStage.length > limit;
          const atLimit = limit !== undefined && allInStage.length === limit;
          const isDropColumn = drag?.stage === stage;
          const slot = isDropColumn ? <div style={{ height: drag?.height }} className="rounded-[calc(var(--radius-2xl)-5px)] border-2 border-dashed border-brand/50 bg-brand/8" aria-hidden /> : null;

          return (
            <div
              key={stage}
              data-column={stage}
              className={cn(
                "flex min-h-72 min-w-0 flex-col rounded-2xl bg-tray p-2.5 ring-1 ring-border/70 ring-inset transition-colors",
                isDropColumn && "bg-brand/6 ring-brand/40",
                mobileStage !== stage && "max-md:hidden",
              )}
            >
              <div className="mb-2.5 flex items-center justify-between gap-2 px-1.5 pt-0.5">
                <div className="flex min-w-0 items-center gap-2">
                  <h2 className="truncate text-[13px] font-medium">{stage}</h2>
                  <Badge tone={overLimit ? "destructive" : atLimit ? "warning" : "neutral"} size="sm">
                    {limit ? `${allInStage.length}/${limit}` : allInStage.length}
                  </Badge>
                </div>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Add task to ${stage}`}
                  onClick={() => {
                    setAddingStage(stage);
                    setDraftOwner(people[0] ?? "Hannah Cho");
                  }}
                >
                  <PlusIcon />
                </Button>
              </div>

              <div className="flex flex-1 flex-col gap-2">
                {tasks.map((task) => {
                  const stageIdx = allInStage.findIndex((entry) => entry.id === task.id);
                  return (
                    <div key={task.id} className={cn("flex flex-col gap-2", drag?.id === task.id && "hidden")}>
                      {drag?.before === task.id ? slot : null}
                      <Card
                        data-card-id={task.id}
                        onPointerDown={(event) => startPointer(event, task.id)}
                        className="group/card relative cursor-grab gap-2.5 rounded-[calc(var(--radius-2xl)-5px)] p-3 transition-[border-color,box-shadow] select-none hover:border-foreground/18"
                      >
                        <CardFace
                          task={task}
                          action={
                            <Menu>
                              <MenuTrigger
                                render={
                                  <Button
                                    ref={(node) => {
                                      if (node && focusAfterMove.current === task.id) {
                                        focusAfterMove.current = null;
                                        node.focus();
                                      }
                                    }}
                                    variant="ghost"
                                    size="xs"
                                    aria-label={`Move ${task.title}`}
                                    className="-me-1 -mt-1 text-muted-foreground"
                                  />
                                }
                              >
                                Move
                                <ChevronDownIcon />
                              </MenuTrigger>
                              <MenuContent align="end">
                                {stages
                                  .filter((other) => other !== stage)
                                  .map((other) => (
                                    <MenuItem
                                      key={other}
                                      onClick={() => {
                                        focusAfterMove.current = task.id;
                                        commitMove(task.id, other);
                                      }}
                                    >
                                      {other}
                                    </MenuItem>
                                  ))}
                                <MenuSeparator />
                                <MenuItem disabled={stageIdx <= 0} onClick={() => nudgeInColumn(task.id, -1)}>
                                  <ArrowUpIcon /> Move up
                                </MenuItem>
                                <MenuItem disabled={stageIdx === allInStage.length - 1} onClick={() => nudgeInColumn(task.id, 1)}>
                                  <ArrowDownIcon /> Move down
                                </MenuItem>
                              </MenuContent>
                            </Menu>
                          }
                        />
                      </Card>
                    </div>
                  );
                })}

                {drag?.before === null ? slot : null}

                {addingStage === stage ? (
                  <form
                    method="post"
                    className="flex flex-col gap-2 rounded-[calc(var(--radius-2xl)-5px)] border border-brand/40 bg-card p-3 shadow-xs"
                    onSubmit={(event) => {
                      event.preventDefault();
                      addCard(stage);
                    }}
                  >
                    <Input
                      autoFocus
                      aria-label={`New task title for ${stage}`}
                      placeholder="Task title"
                      value={draftTitle}
                      onValueChange={setDraftTitle}
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <Select
                        size="sm"
                        aria-label="Task priority"
                        value={draftPriority}
                        onValueChange={(next) => next && setDraftPriority(next as KanbanPriority)}
                        options={[
                          { value: "Urgent", label: "Urgent" },
                          { value: "High", label: "High" },
                          { value: "Medium", label: "Medium" },
                          { value: "Low", label: "Low" },
                        ]}
                      />
                      <Select
                        size="sm"
                        aria-label="Task assignee"
                        value={draftOwner || people[0] || "Hannah Cho"}
                        onValueChange={(next) => next && setDraftOwner(next)}
                        options={(people.length ? people : ["Hannah Cho"]).map((name) => ({ value: name, label: name }))}
                      />
                    </div>
                    <div className="flex items-center justify-end gap-1.5 pt-1">
                      <Button type="button" variant="ghost" size="xs" onClick={() => { setAddingStage(null); setDraftTitle(""); }}>
                        Cancel
                      </Button>
                      <Button type="submit" size="xs" disabled={!draftTitle.trim()}>
                        Save card
                      </Button>
                    </div>
                  </form>
                ) : null}

                {tasks.length === 0 && !isDropColumn && addingStage !== stage ? (
                  <EmptyState
                    className="my-auto py-8"
                    title={activeFilters ? "No matching tasks" : "No tasks here"}
                    description={activeFilters ? "Clear a filter to view hidden items." : "Add a card or drop one here."}
                  />
                ) : null}
              </div>

              {addingStage !== stage ? (
                <button
                  type="button"
                  onClick={() => {
                    setAddingStage(stage);
                    setDraftOwner(people[0] ?? "Hannah Cho");
                  }}
                  className="mt-2 flex h-8 items-center gap-1.5 rounded-lg px-2 text-[13px] text-muted-foreground transition-colors outline-none hover:bg-card hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <PlusIcon className="size-3.5" aria-hidden />
                  Add card
                </button>
              ) : null}
            </div>
          );
        })}
      </div>

      {drag && draggedTask ? (
        <Card
          aria-hidden
          style={{ left: drag.x - drag.offsetX, top: drag.y - drag.offsetY, width: drag.width, height: drag.height }}
          className="pointer-events-none fixed z-50 scale-[1.02] rotate-[1.2deg] gap-2.5 rounded-[calc(var(--radius-2xl)-5px)] border-brand/45 p-3 shadow-xl"
        >
          <CardFace task={draggedTask} />
        </Card>
      ) : null}
    </section>
  );
}
