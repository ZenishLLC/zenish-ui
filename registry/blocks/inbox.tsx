"use client";

import {
  ArchiveIcon,
  ArrowLeftIcon,
  InboxIcon,
  MailOpenIcon,
  PaperclipIcon,
  ReplyAllIcon,
  ReplyIcon,
  SearchIcon,
  SendIcon,
  StarIcon,
  TagIcon,
  Trash2Icon,
} from "lucide-react";
import { type ComponentProps, type KeyboardEvent, useMemo, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, InputGroup } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type InboxFolder = "inbox" | "starred" | "sent" | "archive" | "trash";
export type InboxAttachment = { name: string; size: string };
export type InboxEntry = {
  id: string;
  author: string;
  email: string;
  time: string;
  body: string;
  attachments?: InboxAttachment[];
};
export type InboxThread = {
  id: string;
  sender: string;
  email: string;
  subject: string;
  snippet: string;
  time: string;
  folder: Exclude<InboxFolder, "starred">;
  label?: string;
  unread?: boolean;
  starred?: boolean;
  entries: InboxEntry[];
};

export type InboxProps = Omit<
  ComponentProps<"section">,
  "heading" | "messages" | "threads" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  /** Legacy tuple support: [sender, subject, body]. */
  messages?: [string, string, string][];
  threads?: InboxThread[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};

const defaultThreads: InboxThread[] = [
  {
    id: "t-customs",
    sender: "Nadia Kowalski",
    email: "n.kowalski@balticbroker.example",
    subject: "Rotterdam manifest clearance · Vessel MV Skagen",
    snippet: "Attached the revised HS codes for pallets 14 through 19 so customs can release before 16:00.",
    time: "10:42 AM",
    folder: "inbox",
    label: "Customs",
    unread: true,
    starred: true,
    entries: [
      {
        id: "e1",
        author: "Nadia Kowalski",
        email: "n.kowalski@balticbroker.example",
        time: "Yesterday, 4:15 PM",
        body: "Hi Harborline ops, Rotterdam port customs flagged six temperature-controlled crates on MV Skagen because the tariff line still references last quarter's code. Could you confirm the updated commercial invoice?",
      },
      {
        id: "e2",
        author: "Owen Park",
        email: "owen@harborline.example",
        time: "Yesterday, 5:02 PM",
        body: "Thanks Nadia. Our warehouse lead verified pallets 14–19 against the supplier packing sheet. Sending the signed amendment now.",
      },
      {
        id: "e3",
        author: "Nadia Kowalski",
        email: "n.kowalski@balticbroker.example",
        time: "10:42 AM",
        body: "Attached the revised HS codes for pallets 14 through 19 so customs can release before 16:00. Once you confirm the consignee phone number on page two, I will file the final release notice.",
        attachments: [
          { name: "MV-Skagen-Manifest-v3.pdf", size: "1.4 MB" },
          { name: "HS-Code-Amendment.csv", size: "84 KB" },
        ],
      },
    ],
  },
  {
    id: "t-berth",
    sender: "Tariq Al-Mansoor",
    email: "tariq@portops.example",
    subject: "Berth 7 crane maintenance shifted to Thursday 06:00",
    snippet: "Your Tuesday arrival keeps its original window; Thursday feeder vessels move to Berth 9.",
    time: "9:18 AM",
    folder: "inbox",
    label: "Urgent",
    unread: true,
    entries: [
      {
        id: "e4",
        author: "Tariq Al-Mansoor",
        email: "tariq@portops.example",
        time: "9:18 AM",
        body: "Heads up for dispatch: hydraulic inspection on Crane 7B was rescheduled from Tuesday evening to Thursday 06:00–11:00. Your Tuesday arrival keeps its original window; Thursday feeder vessels move to Berth 9 with no extra drayage fee.",
        attachments: [{ name: "Berth-Allocation-Week20.pdf", size: "620 KB" }],
      },
    ],
  },
  {
    id: "t-coldchain",
    sender: "Elena Morales",
    email: "elena@northsea-cold.example",
    subject: "Reefer unit #408 sensor calibration certificate",
    snippet: "Annual probe check passed within 0.1 C across all three zones. Certificate attached for audit.",
    time: "8:05 AM",
    folder: "inbox",
    label: "Partners",
    unread: true,
    entries: [
      {
        id: "e5",
        author: "Elena Morales",
        email: "elena@northsea-cold.example",
        time: "8:05 AM",
        body: "Annual probe check passed within 0.1 C across all three zones. The signed calibration certificate is attached for your QA audit folder.",
        attachments: [{ name: "Reefer-408-Calibration.pdf", size: "410 KB" }],
      },
    ],
  },
  {
    id: "t-invoice",
    sender: "Martin Lind",
    email: "accounts@nordicfuel.example",
    subject: "May bunker fuel statement · Account #HL-902",
    snippet: "Statement total is $18,420.00 net 30, reflecting the 4% volume rebate on Antwerp refuels.",
    time: "Yesterday",
    folder: "inbox",
    label: "Billing",
    starred: true,
    entries: [
      {
        id: "e6",
        author: "Martin Lind",
        email: "accounts@nordicfuel.example",
        time: "Yesterday, 2:40 PM",
        body: "Please find your May bunker fuel statement attached. Total due is $18,420.00 net 30, reflecting the 4% volume rebate on Antwerp refuels.",
        attachments: [{ name: "Statement-May-HL902.pdf", size: "295 KB" }],
      },
    ],
  },
  {
    id: "t-drayage",
    sender: "Keiko Sato",
    email: "ksato@pacificdray.example",
    subject: "Chassis availability for Vancouver terminal pickup",
    snippet: "Twelve 40ft tri-axle chassis are reserved under Harborline dispatch for Monday morning.",
    time: "Yesterday",
    folder: "inbox",
    label: "Partners",
    entries: [
      {
        id: "e7",
        author: "Keiko Sato",
        email: "ksato@pacificdray.example",
        time: "Yesterday, 11:20 AM",
        body: "Confirming twelve 40ft tri-axle chassis are reserved under Harborline dispatch for Monday morning starting at 05:30. Drivers can check in directly at Gate C.",
      },
    ],
  },
  {
    id: "t-insurance",
    sender: "David Okafor",
    email: "d.okafor@meridianmarine.example",
    subject: "Updated cargo rider for high-value optical gear",
    snippet: "Policy endorsement #44-B is active for the Osaka to Seattle shipment leaving Friday.",
    time: "May 11",
    folder: "inbox",
    label: "Customs",
    entries: [
      {
        id: "e8",
        author: "David Okafor",
        email: "d.okafor@meridianmarine.example",
        time: "May 11, 3:12 PM",
        body: "Policy endorsement #44-B is active for the Osaka to Seattle shipment leaving Friday. Deductible remains $2,500 per container.",
      },
    ],
  },
  {
    id: "t-edi",
    sender: "Rachel Cho",
    email: "rcho@harborline.example",
    subject: "EDI 315 milestone feed latency back to normal",
    snippet: "Carrier partner fixed their SFTP batch job; backlog of 140 status events cleared in 4 minutes.",
    time: "May 10",
    folder: "inbox",
    entries: [
      {
        id: "e9",
        author: "Rachel Cho",
        email: "rcho@harborline.example",
        time: "May 10, 6:48 PM",
        body: "Carrier partner fixed their SFTP batch job and the backlog of 140 container status events cleared in 4 minutes. No customer alerts were missed.",
      },
    ],
  },
  {
    id: "t-quote",
    sender: "Jonas Becker",
    email: "j.becker@alpinemed.example",
    subject: "Q3 air-sea hybrid quote request (Zurich to Chicago)",
    snippet: "Looking for weekly consolidated temperature-controlled transit starting July 6.",
    time: "May 9",
    folder: "inbox",
    label: "Billing",
    starred: true,
    entries: [
      {
        id: "e10",
        author: "Jonas Becker",
        email: "j.becker@alpinemed.example",
        time: "May 9, 1:15 PM",
        body: "We are planning our Q3 distribution schedule and need weekly consolidated temperature-controlled transit from Zurich to Chicago starting July 6. Roughly 4 pallets per week.",
      },
    ],
  },
  {
    id: "t-sent",
    sender: "Owen Park",
    email: "owen@harborline.example",
    subject: "Signed warehouse lease extension · Tacoma Annex",
    snippet: "Countersigned copy returned to property management for the 18-month term.",
    time: "May 8",
    folder: "sent",
    entries: [
      {
        id: "e11",
        author: "Owen Park",
        email: "owen@harborline.example",
        time: "May 8, 9:50 AM",
        body: "Countersigned copy returned to property management for the 18-month term beginning July 1.",
      },
    ],
  },
  {
    id: "t-arch",
    sender: "Port Security Desk",
    email: "badges@portops.example",
    subject: "TWIC badge renewal completed for 4 drivers",
    snippet: "All four driver credentials are active in the automated gate system.",
    time: "May 4",
    folder: "archive",
    entries: [
      {
        id: "e12",
        author: "Port Security Desk",
        email: "badges@portops.example",
        time: "May 4, 2:00 PM",
        body: "All four driver credentials are active in the automated gate system through May 2030.",
      },
    ],
  },
];

const folderItems: { id: InboxFolder; label: string; icon: typeof InboxIcon }[] = [
  { id: "inbox", label: "Inbox", icon: InboxIcon },
  { id: "starred", label: "Starred", icon: StarIcon },
  { id: "sent", label: "Sent", icon: SendIcon },
  { id: "archive", label: "Archive", icon: ArchiveIcon },
  { id: "trash", label: "Trash", icon: Trash2Icon },
];
const labels = ["Customs", "Urgent", "Billing", "Partners"];

export function Inbox({
  heading = "Harborline Mail",
  messages,
  threads: providedThreads,
  value,
  defaultValue,
  onValueChange,
  className,
  ...rest
}: InboxProps) {
  const initialThreads = useMemo<InboxThread[]>(() => {
    if (providedThreads) return providedThreads;
    if (messages) {
      return messages.map(([sender, subject, body], index) => ({
        id: subject,
        sender,
        email: `${sender.toLowerCase().replace(/\s+/g, ".")}@example.com`,
        subject,
        snippet: body,
        time: "Today",
        folder: "inbox",
        unread: index > 0,
        entries: [{ id: `m-${index}`, author: sender, email: `${sender.toLowerCase().replace(/\s+/g, ".")}@example.com`, time: "Today", body }],
      }));
    }
    return defaultThreads;
  }, [providedThreads, messages]);

  const [list, setList] = useState<InboxThread[]>(initialThreads);
  const [folder, setFolder] = useState<InboxFolder>("inbox");
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [mobileReading, setMobileReading] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replyAll, setReplyAll] = useState(false);
  const replyBox = useRef<HTMLTextAreaElement>(null);
  const [notice, setNotice] = useState("");
  const [current, change] = useAgentValue(value, defaultValue ?? initialThreads[0]?.id ?? "", onValueChange);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter((thread) => {
      if (folder === "starred") {
        if (!thread.starred || thread.folder === "trash") return false;
      } else if (thread.folder !== folder) {
        return false;
      }
      if (activeLabel && thread.label !== activeLabel) return false;
      if (!q) return true;
      return `${thread.sender} ${thread.subject} ${thread.snippet} ${thread.label ?? ""}`.toLowerCase().includes(q);
    });
  }, [list, folder, activeLabel, query]);

  const active = list.find((thread) => thread.id === current) ?? visible[0];
  const unreadInbox = list.filter((t) => t.folder === "inbox" && t.unread).length;

  function openThread(id: string) {
    change(id);
    setMobileReading(true);
    setList((prev) => prev.map((t) => (t.id === id ? { ...t, unread: false } : t)));
  }

  function toggleStar(id: string) {
    setList((prev) => prev.map((t) => (t.id === id ? { ...t, starred: !t.starred } : t)));
  }

  function moveThreads(ids: string[], target: Exclude<InboxFolder, "starred">, verb: string) {
    setList((prev) => prev.map((t) => (ids.includes(t.id) ? { ...t, folder: target } : t)));
    setSelected((prev) => prev.filter((id) => !ids.includes(id)));
    if (active && ids.includes(active.id)) setMobileReading(false);
    setNotice(`${ids.length} ${ids.length === 1 ? "conversation" : "conversations"} ${verb}.`);
  }

  function markReadState(ids: string[], unread: boolean) {
    setList((prev) => prev.map((t) => (ids.includes(t.id) ? { ...t, unread } : t)));
    setSelected([]);
    setNotice(`Marked ${ids.length} ${ids.length === 1 ? "conversation" : "conversations"} as ${unread ? "unread" : "read"}.`);
  }

  function sendReply() {
    if (!active || !replyText.trim()) return;
    const body = replyText.trim();
    setList((prev) =>
      prev.map((t) =>
        t.id === active.id
          ? {
              ...t,
              time: "Just now",
              snippet: body,
              entries: [...t.entries, { id: `r-${Date.now()}`, author: "You", email: "ops@harborline.example", time: "Just now", body }],
            }
          : t,
      ),
    );
    setReplyText("");
    setNotice("Reply sent.");
  }

  function handleShortcut(event: KeyboardEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest("input, textarea, select, [contenteditable]")) return;
    if (event.key !== "j" && event.key !== "k" && event.key !== "e" && event.key !== "s") return;
    if (!visible.length) return;
    const idx = visible.findIndex((t) => t.id === active?.id);
    if (event.key === "j") {
      event.preventDefault();
      const next = visible[Math.min(visible.length - 1, idx + 1)];
      if (next) openThread(next.id);
    } else if (event.key === "k") {
      event.preventDefault();
      const prev = visible[Math.max(0, idx - 1)];
      if (prev) openThread(prev.id);
    } else if (event.key === "s" && active) {
      event.preventDefault();
      toggleStar(active.id);
    } else if (event.key === "e" && active) {
      event.preventDefault();
      moveThreads([active.id], "archive", "archived");
    }
  }

  const visibleIds = visible.map((t) => t.id);
  const selectedVisible = visibleIds.filter((id) => selected.includes(id)).length;

  return (
    <section
      data-slot="inbox"
      tabIndex={-1}
      onKeyDown={handleShortcut}
      className={cn(
        "grid min-h-dvh w-full bg-background text-sm outline-none [overflow-wrap:anywhere] md:grid-cols-[20rem_minmax(0,1fr)] lg:grid-cols-[13.5rem_21rem_minmax(0,1fr)]",
        className,
      )}
      {...rest}
    >
      <p role="status" className="sr-only">
        {notice}
      </p>

      {/* Folder & label rail (desktop) */}
      <aside aria-label="Mail folders" className="hidden flex-col border-e border-border bg-sidebar p-3 lg:flex">
        <div className="mb-3 flex items-center justify-between px-2 pt-1">
          <h1 className="text-sm font-medium">{heading}</h1>
          <Badge tone="brand" size="sm">
            {unreadInbox}
          </Badge>
        </div>
        <nav className="flex flex-col gap-0.5">
          {folderItems.map((item) => {
            const Icon = item.icon;
            const on = folder === item.id && !activeLabel;
            const count =
              item.id === "inbox"
                ? unreadInbox
                : item.id === "starred"
                  ? list.filter((t) => t.starred && t.folder !== "trash").length
                  : list.filter((t) => t.folder === item.id).length;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={on ? "page" : undefined}
                onClick={() => {
                  setFolder(item.id);
                  setActiveLabel(null);
                  setSelected([]);
                }}
                className={cn(
                  "flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                  on ? "bg-sidebar-accent font-medium text-foreground" : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                <span className="flex-1 truncate text-start">{item.label}</span>
                {count > 0 ? <span className="text-xs text-muted-foreground tabular-nums">{count}</span> : null}
              </button>
            );
          })}
        </nav>

        <p className="mt-5 mb-1.5 px-2.5 text-xs font-medium text-muted-foreground">Labels</p>
        <div className="flex flex-col gap-0.5">
          {labels.map((label) => {
            const on = activeLabel === label;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setFolder("inbox");
                  setActiveLabel(on ? null : label);
                }}
                className={cn(
                  "flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                  on ? "bg-brand/10 font-medium text-brand" : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground",
                )}
              >
                <TagIcon className="size-3.5 shrink-0" aria-hidden />
                <span className="flex-1 truncate text-start">{label}</span>
              </button>
            );
          })}
        </div>

        <p className="mt-auto px-2.5 pt-4 text-xs text-muted-foreground">Keys: j / k navigate, s star, e archive</p>
      </aside>

      {/* Thread list pane */}
      <div className={cn("flex min-h-0 min-w-0 flex-col border-e border-border bg-card", mobileReading && "max-md:hidden")}>
        <div className="flex flex-col gap-2.5 border-b border-border p-3">
          <div className="flex items-center justify-between gap-2 lg:hidden">
            <h1 className="truncate text-sm font-medium">{heading}</h1>
            <div className="w-36">
              <Select
                size="sm"
                aria-label="Folder"
                value={folder}
                onValueChange={(next) => {
                  if (next) {
                    setFolder(next as InboxFolder);
                    setActiveLabel(null);
                  }
                }}
                options={folderItems.map((item) => ({ value: item.id, label: item.label }))}
              />
            </div>
          </div>

          <InputGroup leading={<SearchIcon />}>
            <Input
              type="search"
              aria-label="Search mail"
              placeholder="Search mail"
              value={query}
              onValueChange={setQuery}
            />
          </InputGroup>

          <div className="flex min-h-7 items-center gap-1.5">
            <Checkbox
              aria-label="Select all conversations"
              checked={visibleIds.length > 0 && selectedVisible === visibleIds.length}
              indeterminate={selectedVisible > 0 && selectedVisible < visibleIds.length}
              onCheckedChange={(on) => setSelected(on ? visibleIds : [])}
            />
            {selected.length > 0 ? (
              <div className="flex flex-1 flex-wrap items-center gap-1">
                <span className="ms-1 text-xs font-medium tabular-nums">{selected.length} selected</span>
                <Button variant="ghost" size="xs" onClick={() => markReadState(selected, false)}>
                  <MailOpenIcon /> Read
                </Button>
                <Button variant="ghost" size="xs" onClick={() => moveThreads(selected, "archive", "archived")}>
                  <ArchiveIcon /> Archive
                </Button>
                <Button variant="ghost" size="xs" onClick={() => moveThreads(selected, "trash", "moved to trash")}>
                  <Trash2Icon /> Delete
                </Button>
              </div>
            ) : (
              <span className="ms-1 text-xs text-muted-foreground tabular-nums">
                {visible.length} {visible.length === 1 ? "conversation" : "conversations"}
                {activeLabel ? ` · ${activeLabel}` : ""}
              </span>
            )}
          </div>
        </div>

        <div className="flex-1 divide-y divide-border overflow-y-auto">
          {visible.length ? (
            visible.map((thread) => {
              const isCurrent = active?.id === thread.id;
              const isChecked = selected.includes(thread.id);
              return (
                <div
                  key={thread.id}
                  className={cn(
                    "group/row flex items-start gap-2.5 px-3 py-3 transition-colors",
                    isCurrent ? "bg-brand/7" : "hover:bg-accent/60",
                  )}
                >
                  <div className="pt-0.5">
                    <Checkbox
                      aria-label={`Select ${thread.subject}`}
                      checked={isChecked}
                      onCheckedChange={(on) =>
                        setSelected((prev) => (on ? [...prev, thread.id] : prev.filter((id) => id !== thread.id)))
                      }
                    />
                  </div>
                  <button
                    type="button"
                    aria-pressed={isCurrent}
                    onClick={() => openThread(thread.id)}
                    className="flex min-w-0 flex-1 flex-col gap-1 text-start outline-none focus-visible:underline"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-1.5">
                        {thread.unread ? <span className="size-2 shrink-0 rounded-full bg-brand" aria-label="Unread" /> : null}
                        <span className={cn("truncate text-[13px]", thread.unread ? "font-semibold text-foreground" : "font-medium text-foreground/85")}>
                          {thread.sender}
                        </span>
                        {thread.entries.length > 1 ? (
                          <span className="text-xs text-muted-foreground tabular-nums">{thread.entries.length}</span>
                        ) : null}
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{thread.time}</span>
                    </div>
                    <p className={cn("truncate text-[13px]", thread.unread ? "font-medium text-foreground" : "text-foreground/85")}>
                      {thread.subject}
                    </p>
                    <p className="line-clamp-2 text-xs/5 text-muted-foreground">{thread.snippet}</p>
                    {thread.label || thread.entries.some((e) => e.attachments?.length) ? (
                      <div className="mt-0.5 flex items-center gap-1.5">
                        {thread.label ? <Badge size="sm">{thread.label}</Badge> : null}
                        {thread.entries.some((e) => e.attachments?.length) ? (
                          <PaperclipIcon className="size-3 text-muted-foreground" aria-label="Has attachment" />
                        ) : null}
                      </div>
                    ) : null}
                  </button>
                  <button
                    type="button"
                    aria-label={thread.starred ? `Unstar ${thread.subject}` : `Star ${thread.subject}`}
                    aria-pressed={!!thread.starred}
                    onClick={() => toggleStar(thread.id)}
                    className={cn(
                      "mt-0.5 grid size-6 shrink-0 place-items-center rounded-md transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                      thread.starred ? "text-chart-3" : "text-muted-foreground/50 hover:text-foreground",
                    )}
                  >
                    <StarIcon className={cn("size-3.5", thread.starred && "fill-current")} />
                  </button>
                </div>
              );
            })
          ) : (
            <EmptyState
              className="py-12"
              icon={<InboxIcon />}
              title="No conversations"
              description={query ? "Try a different search term." : "This folder is clear."}
            />
          )}
        </div>
      </div>

      {/* Reading pane */}
      <article className={cn("flex min-h-0 min-w-0 flex-col bg-background", !mobileReading && "max-md:hidden")}>
        {active ? (
          <>
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-4 py-3 sm:px-6">
              <div className="flex min-w-0 items-center gap-2">
                <Button variant="ghost" size="sm" className="md:hidden" onClick={() => setMobileReading(false)}>
                  <ArrowLeftIcon className="rtl:-scale-x-100" /> Back
                </Button>
                <h2 className="truncate text-base font-medium tracking-tight">{active.subject}</h2>
                {active.label ? <Badge size="sm">{active.label}</Badge> : null}
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={active.starred ? "Remove star" : "Star conversation"}
                  onClick={() => toggleStar(active.id)}
                >
                  <StarIcon className={cn(active.starred && "fill-current text-chart-3")} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Mark unread"
                  onClick={() => markReadState([active.id], true)}
                >
                  <MailOpenIcon />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Archive conversation"
                  onClick={() => moveThreads([active.id], "archive", "archived")}
                >
                  <ArchiveIcon />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Delete conversation"
                  onClick={() => moveThreads([active.id], "trash", "moved to trash")}
                >
                  <Trash2Icon />
                </Button>
              </div>
            </header>

            <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4 sm:p-6">
              {active.entries.map((entry) => (
                <div key={entry.id} className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar name={entry.author} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium">{entry.author}</p>
                        <p className="truncate text-xs text-muted-foreground">{entry.email}</p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground tabular-nums">{entry.time}</span>
                  </div>
                  <p className="mt-3.5 max-w-2xl text-sm/6 text-foreground/90">{entry.body}</p>
                  {entry.attachments?.length ? (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
                      {entry.attachments.map((file) => (
                        <button
                          key={file.name}
                          type="button"
                          onClick={() => setNotice(`Downloaded ${file.name}`)}
                          className="inline-flex items-center gap-2 rounded-lg border border-border bg-tray px-2.5 py-1.5 text-xs transition-colors hover:bg-accent"
                        >
                          <PaperclipIcon className="size-3.5 text-muted-foreground" aria-hidden />
                          <span className="font-medium">{file.name}</span>
                          <span className="text-muted-foreground tabular-nums">{file.size}</span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>

            <form
              method="post"
              className="border-t border-border bg-card p-4 sm:px-6"
              onSubmit={(event) => {
                event.preventDefault();
                sendReply();
              }}
            >
              <div className="mb-2 flex items-center gap-2">
                <Button
                  type="button"
                  variant={!replyAll ? "secondary" : "ghost"}
                  size="xs"
                  aria-pressed={!replyAll}
                  onClick={() => {
                    setReplyAll(false);
                    replyBox.current?.focus();
                  }}
                >
                  <ReplyIcon /> Reply
                </Button>
                <Button
                  type="button"
                  variant={replyAll ? "secondary" : "ghost"}
                  size="xs"
                  aria-pressed={replyAll}
                  onClick={() => {
                    setReplyAll(true);
                    replyBox.current?.focus();
                  }}
                >
                  <ReplyAllIcon /> Reply all
                </Button>
                <span className="ms-auto truncate text-xs text-muted-foreground">To {active.email}</span>
              </div>
              <Textarea
                ref={replyBox}
                aria-label="Reply message"
                rows={3}
                placeholder={`Reply to ${active.sender}...`}
                value={replyText}
                onChange={(event) => setReplyText(event.target.value)}
              />
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">Thread has {active.entries.length} {active.entries.length === 1 ? "message" : "messages"}</span>
                <Button type="submit" size="sm" disabled={!replyText.trim()}>
                  <SendIcon /> Send reply
                </Button>
              </div>
            </form>
          </>
        ) : (
          <EmptyState
            className="m-auto"
            icon={<InboxIcon />}
            title="Select a conversation"
            description="Choose a thread from the list or press j to step through your mail."
          />
        )}
      </article>
    </section>
  );
}
