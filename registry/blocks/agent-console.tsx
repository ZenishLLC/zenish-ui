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
import { Card } from "@/components/ui/card";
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
    goal: "Give refunds a separate worker",
    task: "Running tests",
    state: "working",
    elapsed: "6m 12s",
    cost: "$0.84",
    tokens: "212K",
    tasks: [
      { id: "read", label: "Read the refund service", done: true },
      { id: "split", label: "Move refunds to a separate queue", done: true },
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
    task: "Needs approval",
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
  { id: "publish", agent: "Quill", action: "Publish the February changelog?", detail: "This will email 2,140 subscribers and update the site.", approveLabel: "Publish" },
  { id: "migrate", agent: "Mason", action: "Update the staging queue?", detail: "Staging refunds pause for about a minute.", approveLabel: "Run migration" },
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
    <div data-slot="agent-console" className="mx-auto grid w-full max-w-6xl items-start gap-6 px-4 py-6 sm:px-6 sm:py-8 md:grid-cols-[19rem_minmax(0,1fr)] md:grid-rows-[auto_1fr] lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-x-8">
      <aside className="min-w-0">
        <h1 className="mb-4 text-2xl font-medium tracking-tight">{title}</h1>
        <AgentRoster
          className="max-w-none"
          agents={agents.map((entry) => ({
            name: entry.name,
            task: stopped.includes(entry.name) ? "Stopped" : paused.includes(entry.name) ? "Paused" : entry.task,
            state: paused.includes(entry.name) || stopped.includes(entry.name) ? "idle" : entry.state,
          }))}
          value={agent.name}
          onValueChange={setName}
        />
      </aside>
      <main className="flex min-w-0 flex-col gap-6 md:col-start-2 md:row-span-2 md:row-start-1">
        <header className="flex flex-wrap items-center justify-between gap-4 md:min-h-12">
          <div className="flex min-w-0 items-center gap-3">
            <AgentAvatar aria-hidden name={agent.name} className="size-11" />
            <div className="min-w-0">
              <h2 className="text-xl/6 font-medium tracking-tight text-balance">{agent.goal}</h2>
              <p className="mt-0.5 flex items-center gap-2 text-[13px] text-muted-foreground">
                {agent.name} <AgentStatus state={resting ? "idle" : agent.state} />
              </p>
            </div>
          </div>
          {active ? (
            <RunControls
              paused={isPaused}
              showElapsed={false}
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
        <Card className="grid grid-cols-3 divide-x py-4 [&>*]:px-3 sm:[&>*]:px-(--pad)">
          <Stat label="Elapsed" value={agent.elapsed} />
          <Stat label="Tokens" value={agent.tokens} />
          <Stat label="Cost" value={agent.cost} />
        </Card>
        <Tabs key={agent.name} defaultValue="trace" className="gap-4">
          <TabsList variant="underline" aria-label="Run details">
            <Tab value="trace">Trace</Tab>
            <Tab value="log">Activity</Tab>
            <Tab value="changes">
              Changes ({agent.files.length})
            </Tab>
          </TabsList>
          <TabsPanel value="trace">
            <TraceWaterfall className="max-w-none" defaultValue={agent.spans.at(-1)?.id} spans={agent.spans} unit="s" />
          </TabsPanel>
          <TabsPanel value="log">
            <ActivityLog className="max-w-none" events={agent.events} />
          </TabsPanel>
          <TabsPanel value="changes">
            {agent.files.length ? <ChangeSummary className="max-w-none" files={agent.files} onSelect={(path) => onOpenFile?.(path)} /> : <EmptyState title="No files changed" description="This run only read the project." />}
          </TabsPanel>
        </Tabs>
        <section aria-label={`${agent.name}'s plan`}>
          <TaskList key={agent.name} className="max-w-none" tasks={agent.tasks} defaultValue={agent.tasks.filter((task) => task.done).map((task) => task.id)} />
        </section>
      </main>
      <aside aria-labelledby="needs-you" className="min-w-0">
        <h2 id="needs-you" className="mb-3 text-sm font-medium">Waiting for your review</h2>
        {pending.length ? (
          <Card className="divide-y">
            {pending.map((item) => (
              <div key={item.id} className="pt-4">
                <div className="flex items-center gap-2 px-(--pad) text-[13px] text-muted-foreground">
                  <AgentAvatar aria-hidden name={item.agent} className="size-5" />
                  {item.agent}
                </div>
                <ApprovalCard
                  className="max-w-none rounded-none border-0 bg-transparent pt-2 shadow-none"
                  action={item.action}
                  detail={item.detail}
                  approveLabel={item.approveLabel}
                  rejectLabel="Not now"
                  onApprove={() => decide(item.id, true)}
                  onReject={() => decide(item.id, false)}
                />
              </div>
            ))}
          </Card>
        ) : (
          <p className="py-4 text-[13px] text-muted-foreground" role="status">Nothing is waiting on you.</p>
        )}
      </aside>
    </div>
  );
}
