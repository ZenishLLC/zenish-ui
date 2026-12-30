"use client";

import { PlayIcon } from "lucide-react";
import { useState } from "react";
import { ActivityLog } from "@/components/ai/activity-log";
import { AgentAvatar } from "@/components/ai/agent-avatar";
import { AgentRoster } from "@/components/ai/agent-roster";
import { AgentStatus, type AgentStatusProps } from "@/components/ai/agent-status";
import { ApprovalCard } from "@/components/ai/approval-card";
import { ChangeSummary } from "@/components/ai/change-summary";
import { RunControls } from "@/components/ai/run-controls";
import { TaskList } from "@/components/ai/task-list";
import { TraceWaterfall } from "@/components/ai/trace-waterfall";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Stat } from "@/components/ui/stat";
import { Tab, Tabs, TabsList, TabsPanel } from "@/components/ui/tabs";

export type ConsoleApproval = { id: string; agent: string; action: string; detail: string; approveLabel?: string };
export type ConsoleAgent = {
  name: string;
  goal: string;
  task: string;
  state: AgentStatusProps["state"];
  elapsed: string;
  cost: string;
  tokens: string;
  tasks: { id: string; label: string; done?: boolean }[];
  spans: { id: string; label: string; start: number; duration: number }[];
  events: { time: string; actor: string; action: string; failed?: boolean }[];
  files: { path: string; added: number; removed: number }[];
};
export type AgentConsoleProps = {
  title?: string;
  agents?: ConsoleAgent[];
  approvals?: ConsoleApproval[];
  onDecide?: (id: string, approved: boolean) => void;
  onControl?: (agent: string, action: "pause" | "resume" | "stop") => void;
  onOpenFile?: (path: string) => void;
};

const defaultAgents: ConsoleAgent[] = [
  {
    name: "Mason",
    goal: "Move refunds to their own worker",
    task: "Running tests",
    state: "working",
    elapsed: "6m 12s",
    cost: "$0.84",
    tokens: "212K",
    tasks: [
      { id: "read", label: "Read the refund service", done: true },
      { id: "split", label: "Split the queue consumer", done: true },
      { id: "test", label: "Run the payment tests" },
      { id: "note", label: "Write the rollout note" },
    ],
    spans: [
      { id: "plan", label: "Plan", start: 0, duration: 48 },
      { id: "read", label: "Read files", start: 48, duration: 74 },
      { id: "edit", label: "Edit code", start: 122, duration: 138 },
      { id: "tests", label: "Run tests", start: 260, duration: 112 },
    ],
    events: [
      { time: "09:41", actor: "Mason", action: "read 18 files" },
      { time: "09:43", actor: "Mason", action: "edited refund-worker.ts" },
      { time: "09:45", actor: "Tests", action: "failed on retry limits", failed: true },
      { time: "09:46", actor: "Mason", action: "capped retries at five" },
    ],
    files: [
      { path: "src/refund-worker.ts", added: 142, removed: 8 },
      { path: "src/queue.ts", added: 12, removed: 61 },
      { path: "tests/refund-worker.test.ts", added: 88, removed: 0 },
    ],
  },
  {
    name: "Quill",
    goal: "Draft the February changelog",
    task: "Waiting for approval",
    state: "blocked",
    elapsed: "3m 40s",
    cost: "$0.19",
    tokens: "48K",
    tasks: [
      { id: "collect", label: "Collect merged changes", done: true },
      { id: "draft", label: "Write the draft", done: true },
      { id: "publish", label: "Publish the page" },
    ],
    spans: [
      { id: "collect", label: "Collect", start: 0, duration: 66 },
      { id: "draft", label: "Write draft", start: 66, duration: 154 },
    ],
    events: [
      { time: "09:38", actor: "Quill", action: "found 27 merged changes" },
      { time: "09:42", actor: "Quill", action: "asked to publish the draft" },
    ],
    files: [{ path: "content/changelog/february.md", added: 64, removed: 0 }],
  },
  {
    name: "Rook",
    goal: "Check dependencies for known issues",
    task: "2 updates needed",
    state: "done",
    elapsed: "1m 05s",
    cost: "$0.04",
    tokens: "11K",
    tasks: [
      { id: "scan", label: "Scan the lockfile", done: true },
      { id: "report", label: "Write the report", done: true },
    ],
    spans: [
      { id: "scan", label: "Scan", start: 0, duration: 41 },
      { id: "report", label: "Report", start: 41, duration: 24 },
    ],
    events: [{ time: "09:30", actor: "Rook", action: "checked 412 packages" }],
    files: [],
  },
];
const defaultApprovals: ConsoleApproval[] = [
  { id: "publish", agent: "Quill", action: "Publish the February changelog?", detail: "It goes live on the public site and to 2,140 subscribers.", approveLabel: "Publish" },
  { id: "migrate", agent: "Mason", action: "Run the queue migration on staging?", detail: "Staging refunds pause for about a minute.", approveLabel: "Run migration" },
];

export function AgentConsole({ title = "Agents", agents = defaultAgents, approvals = defaultApprovals, onDecide, onControl, onOpenFile }: AgentConsoleProps) {
  const [name, setName] = useState(agents[0]?.name ?? "");
  const [pending, setPending] = useState(approvals);
  const [paused, setPaused] = useState<string[]>([]);
  const [stopped, setStopped] = useState<string[]>([]);
  const agent = agents.find((entry) => entry.name === name) ?? agents[0];
  const decide = (id: string, approved: boolean) => {
    setPending((list) => list.filter((item) => item.id !== id));
    onDecide?.(id, approved);
  };
  if (!agent) return <EmptyState title="No agents yet" description="Start one and its progress shows up here." />;
  const isPaused = paused.includes(agent.name);
  const isStopped = stopped.includes(agent.name);
  const active = agent.state === "working" && !isStopped;
  const resting = isPaused || isStopped;
  const resume = () => {
    setPaused(paused.filter((entry) => entry !== agent.name));
    setStopped(stopped.filter((entry) => entry !== agent.name));
    onControl?.(agent.name, "resume");
  };
  return (
    <div className="grid min-h-dvh lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[17rem_minmax(0,1fr)_21rem]">
      <aside className="border-b border-border bg-sidebar p-3 lg:border-e lg:border-b-0">
        <h1 className="px-2.5 pt-1 pb-3 font-medium">{title}</h1>
        <AgentRoster className="max-w-none" agents={agents.map((entry) => ({ name: entry.name, task: entry.task, state: paused.includes(entry.name) || stopped.includes(entry.name) ? "idle" : entry.state }))} value={agent.name} onValueChange={setName} />
      </aside>
      <main className="flex min-w-0 flex-col gap-6 p-4 sm:p-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <AgentAvatar name={agent.name} state={active && !isPaused ? "working" : "idle"} />
            <div className="min-w-0">
              <h2 className="text-lg/6 font-medium tracking-tight text-balance">{agent.goal}</h2>
              <p className="mt-0.5 flex items-center gap-2 text-[13px] text-muted-foreground">
                {agent.name} <AgentStatus state={resting ? "idle" : agent.state} />
              </p>
            </div>
          </div>
          {active ? (
            <RunControls
              paused={isPaused}
              elapsed={agent.elapsed}
              onPause={() => { setPaused([...paused, agent.name]); onControl?.(agent.name, "pause"); }}
              onResume={resume}
              onStop={() => { setStopped([...stopped, agent.name]); onControl?.(agent.name, "stop"); }}
            />
          ) : isStopped ? (
            <Button variant="outline" size="sm" onClick={resume}>
              <PlayIcon /> Start again
            </Button>
          ) : null}
        </header>
        <div className="grid grid-cols-3 gap-4 border-y border-border py-4">
          <Stat label="Elapsed" value={agent.elapsed} />
          <Stat label="Tokens" value={agent.tokens} />
          <Stat label="Cost" value={agent.cost} />
        </div>
        <Tabs key={agent.name} defaultValue="trace" className="gap-5">
          <TabsList variant="underline" aria-label="Run details">
            <Tab value="trace">Trace</Tab>
            <Tab value="log">Log</Tab>
            <Tab value="changes">
              Changes <Badge size="sm">{agent.files.length}</Badge>
            </Tab>
          </TabsList>
          <TabsPanel value="trace">
            <TraceWaterfall className="max-w-none" spans={agent.spans} unit="s" />
          </TabsPanel>
          <TabsPanel value="log">
            <ActivityLog className="max-w-none" events={agent.events} />
          </TabsPanel>
          <TabsPanel value="changes">
            {agent.files.length ? <ChangeSummary className="max-w-none" files={agent.files} onSelect={(path) => onOpenFile?.(path)} /> : <EmptyState title="No files changed" description="This run only read the project." />}
          </TabsPanel>
        </Tabs>
      </main>
      <aside aria-label="Your attention" className="flex min-w-0 flex-col gap-8 border-t border-border p-4 sm:p-6 lg:col-start-2 xl:col-start-3 xl:border-s xl:border-t-0 xl:p-5">
        <section aria-labelledby="needs-you">
          <h2 id="needs-you" className="mb-3 flex items-center gap-2 text-sm font-medium">
            Needs you {pending.length ? <Badge tone="brand" size="sm">{pending.length}</Badge> : null}
          </h2>
          {pending.length ? (
            <div className="flex flex-col gap-3">
              {pending.map((item) => (
                <ApprovalCard key={item.id} className="max-w-none" action={item.action} detail={<>{item.detail} Asked by {item.agent}.</>} approveLabel={item.approveLabel} rejectLabel="Not now" onApprove={() => decide(item.id, true)} onReject={() => decide(item.id, false)} />
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-tray px-4 py-6 text-center text-[13px] text-muted-foreground" role="status">Nothing is waiting on you.</p>
          )}
        </section>
        <section aria-label={`${agent.name}'s plan`}>
          <TaskList key={agent.name} className="max-w-none" tasks={agent.tasks} defaultValue={agent.tasks.filter((task) => task.done).map((task) => task.id)} />
        </section>
      </aside>
    </div>
  );
}
