"use client";

import {
  ArrowDownIcon,
  ArrowUpIcon,
  EllipsisIcon,
  GripVerticalIcon,
  MessageSquareIcon,
  PlusIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import { type ComponentProps, type PointerEvent as ReactPointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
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
  /** Dates or a short line beside the heading. */
  detail?: string;
  stages?: string[];
  limits?: Record<string, number>;
  value?: KanbanTask[];
  defaultValue?: KanbanTask[];
  onValueChange?: (next: KanbanTask[]) => void;
};

const defaultStages = ["To do", "Doing", "To check", "Done"];
const defaultLimits: Record<string, number> = { Doing: 4, "To check": 3 };
const defaultTasks: KanbanTask[] = [
  { id: "lamb", title: "Taste the new lamb dish", owner: "Hannah Cho", stage: "To do", labels: ["Kitchen"], due: "May 19", comments: 4, priority: "High" },
  { id: "photos", title: "Book a photographer", owner: "Devon Brooks", stage: "To do", labels: ["Photos"], due: "May 21", comments: 2 },
  { id: "allergy", title: "Write the allergy notes", owner: "Claire Lin", stage: "To do", labels: ["Menu", "Kitchen"], due: "May 22", comments: 1 },
  { id: "prices", title: "Agree on prices with both restaurants", owner: "Priya Nair", stage: "Doing", labels: ["Menu"], due: "May 14", overdue: true, comments: 7, priority: "Urgent" },
  { id: "supplier", title: "Find a second supplier for asparagus", owner: "Sam Osei", stage: "Doing", labels: ["Kitchen"], due: "May 15", comments: 5, priority: "High" },
  { id: "website", title: "Update the menu page", owner: "Devon Brooks", stage: "Doing", labels: ["Website"], due: "May 16", comments: 3 },
  { id: "proof", title: "Check the printed proof", owner: "Hannah Cho", stage: "To check", labels: ["Print"], due: "May 14", comments: 9, priority: "High" },
  { id: "wine", title: "Match two wines to the fish", owner: "Claire Lin", stage: "To check", labels: ["Wine"], due: "May 15", comments: 4 },
  { id: "paper", title: "Choose the paper", owner: "Sam Osei", stage: "Done", labels: ["Print"], due: "May 12", comments: 6 },
  { id: "names", title: "Name the set menus", owner: "Priya Nair", stage: "Done", labels: ["Menu"], due: "May 11", comments: 2 },
  { id: "staff", title: "Plan the staff tasting", owner: "Devon Brooks", stage: "Done", labels: ["Team"], due: "May 12", comments: 3 },
];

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
  const pressing = task.priority === "Urgent" || task.priority === "High";
  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 text-sm/5 font-medium text-pretty">{task.title}</p>
        <span className="flex shrink-0 items-center">
          <span data-grip className="touch-none p-1.5 text-muted-foreground pointer-fine:hidden">
            <GripVerticalIcon className="size-4" aria-hidden />
          </span>
          {action}
        </span>
      </div>
      <p className="flex flex-wrap items-center gap-x-3 text-[13px] text-muted-foreground">
        {task.code ? <span className="font-mono text-xs">{task.code}</span> : null}
        {task.labels?.map((label) => <span key={label}>{label}</span>)}
        {pressing ? (
          <span className="flex items-center gap-1.5 text-foreground">
            <span aria-hidden className={cn("size-1.5 rounded-full", task.priority === "Urgent" ? "bg-destructive" : "bg-chart-3")} />
            {task.priority}
          </span>
        ) : null}
      </p>
      <div className="mt-1.5 flex items-center justify-between gap-3 text-[13px] text-muted-foreground tabular-nums">
        <span className={cn(task.overdue && "text-destructive")}>{task.due}</span>
        <span className="flex items-center gap-3">
          {task.comments ? (
            <span className="flex items-center gap-1">
              <MessageSquareIcon className="size-3.5" aria-hidden />
              {task.comments}
              <span className="sr-only">comments</span>
            </span>
          ) : null}
          <Avatar size="sm" name={task.owner} />
        </span>
      </div>
    </>
  );
}

type Press = { id: string; startX: number; startY: number; offsetX: number; offsetY: number; width: number; height: number };
type DragState = Press & { x: number; y: number; stage: string; before: string | null };

export function KanbanBoard({
  heading = "Spring menu",
  detail = "Opens May 28",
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
  const [mobileStage, setMobileStage] = useState<string>(stages[0] ?? "");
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
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
            <h1 className="text-xl font-medium tracking-tight">{heading}</h1>
            <p className="text-muted-foreground">{detail}</p>
          </div>
          <Button
            onClick={() => {
              setAddingStage(stages[0] ?? "");
              setMobileStage(stages[0] ?? "");
              setDraftOwner(people[0] ?? "Hannah Cho");
            }}
          >
            <PlusIcon /> New task
          </Button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <InputGroup leading={<SearchIcon />} className="w-full sm:max-w-52">
            <Input
              type="search"
              aria-label="Filter tasks"
              placeholder="Search"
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
                "inline-flex h-8 shrink-0 items-center rounded-full border px-3 text-[13px] font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                person === "all" ? "border-foreground bg-foreground/5" : "border-border bg-card text-muted-foreground hover:text-foreground",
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
                    on ? "border-foreground bg-foreground/5" : "border-border bg-card text-muted-foreground hover:text-foreground",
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
                { value: "all", label: "Any priority" },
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
          const isDropColumn = drag?.stage === stage;
          const slot = isDropColumn ? <div style={{ height: drag?.height }} className="rounded-xl border border-dashed border-foreground/35 bg-foreground/3" aria-hidden /> : null;

          return (
            <div
              key={stage}
              data-column={stage}
              className={cn(
                "flex min-h-72 min-w-0 flex-col rounded-2xl bg-tray p-2 transition-shadow",
                isDropColumn && "shadow-[inset_0_0_0_1px_var(--input)]",
                mobileStage !== stage && "max-md:hidden",
              )}
            >
              <div className="mb-1.5 flex items-center justify-between gap-2 ps-2">
                <h2 className="flex min-w-0 items-baseline gap-2 font-medium">
                  <span className="truncate">{stage}</span>
                  <span className={cn("text-[13px] font-normal tabular-nums", limit && allInStage.length > limit ? "text-destructive" : "text-muted-foreground")}>
                    {limit ? `${allInStage.length} of ${limit}` : allInStage.length}
                  </span>
                </h2>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-muted-foreground"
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
                        className="relative cursor-grab gap-1 rounded-xl p-3.5 transition-[border-color] select-none hover:border-foreground/20"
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
                                    size="icon-sm"
                                    aria-label={`Move ${task.title}`}
                                    className="-my-1 -me-1.5 text-muted-foreground"
                                  />
                                }
                              >
                                <EllipsisIcon />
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
                    className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3 shadow-sm"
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
                        Add task
                      </Button>
                    </div>
                  </form>
                ) : null}

                {tasks.length === 0 && !isDropColumn && addingStage !== stage ? (
                  <EmptyState
                    className="my-auto py-8"
                    title={activeFilters ? "Nothing matches" : "Nothing here"}
                    description={activeFilters ? "Clear the filters to see the rest." : "Add a task or drop one here."}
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
                  className="mt-1.5 flex h-8 cursor-default items-center gap-1.5 rounded-xl px-2 text-[13px] text-muted-foreground transition-colors outline-none hover:bg-card hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <PlusIcon className="size-3.5" aria-hidden />
                  Add a task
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
          className="pointer-events-none fixed z-50 rotate-1 gap-1 rounded-xl p-3.5 shadow-xl"
        >
          <CardFace task={draggedTask} />
        </Card>
      ) : null}
    </section>
  );
}
