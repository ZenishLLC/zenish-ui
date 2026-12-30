"use client";

import { ArchiveIcon, ArrowLeftIcon, InboxIcon, MailIcon, PaperclipIcon, SearchIcon, SendIcon, StarIcon, Trash2Icon } from "lucide-react";
import { type ComponentProps, type KeyboardEvent, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, InputGroup } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type InboxFolder = "inbox" | "starred" | "sent" | "archive" | "trash";
export type InboxEntry = { id: string; author: string; time: string; body: string; files?: { name: string; size: string; href: string }[] };
export type InboxThread = {
  id: string;
  sender: string;
  email: string;
  subject: string;
  time: string;
  folder: Exclude<InboxFolder, "starred">;
  unread?: boolean;
  starred?: boolean;
  /** Oldest first. The list shows the start of the last one. */
  entries: InboxEntry[];
};

export type InboxProps = Omit<ComponentProps<"section">, "defaultValue"> & {
  heading?: string;
  threads?: InboxThread[];
  /** The open conversation. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
  /** Adds the reply box. The reply shows up once this resolves. */
  onReply?: (threadId: string, text: string) => void | Promise<void>;
  /** Called after conversations move to another folder. */
  onMove?: (threadIds: string[], folder: InboxThread["folder"]) => void;
};

const mail = (id: string, sender: string, subject: string, time: string, body: string, extra: Partial<InboxThread> = {}): InboxThread => ({
  id,
  sender,
  email: `${sender.split(" ")[0]!.toLowerCase()}@example.com`,
  subject,
  time,
  folder: "inbox",
  entries: [{ id: `${id}-1`, author: sender, time, body }],
  ...extra,
});

const guesthouse: InboxThread[] = [
  mail("wedding", "Nadia Kowalski", "Rooms for a small wedding", "10:42 AM", "", {
    unread: true,
    starred: true,
    entries: [
      { id: "w1", author: "Nadia Kowalski", time: "Yesterday, 4:15 PM", body: "Hello! We are getting married in the village on September 18 and have about twenty guests to put up. Do you have six rooms for the Friday and Saturday night?" },
      { id: "w2", author: "Owen Park", time: "Yesterday, 5:02 PM", body: "Congratulations! Yes, we can hold six rooms for you, and the garden room for breakfast. Shall I keep them until the end of the month?" },
      { id: "w3", author: "Nadia Kowalski", time: "10:42 AM", body: "That would be perfect, thank you. Two of our guests use a wheelchair, so could they have rooms on the ground floor? I have attached the list of names.", files: [{ name: "Guest list.pdf", size: "84 KB", href: "#guest-list" }] },
    ],
  }),
  mail("bread", "Tariq Mansoor", "No bread delivery on Thursday", "9:18 AM", "Our oven is being serviced on Thursday morning. I can bring a double order on Wednesday evening, or you can pick up from the shop in town. Which is easier?", { unread: true }),
  mail("lost", "Elena Morales", "I think I left a green scarf", "8:05 AM", "We had room 4 last weekend. It is probably on the hook behind the door. I am happy to pay for the postage.", { unread: true }),
  mail("boiler", "Martin Lind", "Boiler checked, all fine", "Yesterday", "The yearly check is done and everything passed. I replaced one valve, which is on the invoice. See you next spring.", { starred: true }),
  mail("dog", "Keiko Sato", "Can we bring our dog?", "Yesterday", "She is small, old and sleeps most of the day. We are booked from June 3 to June 6."),
  mail("walk", "David Okafor", "Thank you for the walking map", "May 11", "The route past the mill was the best part of our week. We told three friends about you."),
  mail("photos", "Rachel Cho", "Photos of the new rooms", "May 10", "All of them are ready. The light in room 7 was lovely, so I took a few more there. Tell me which ones you want for the website."),
  mail("group", "Jonas Becker", "Cycling group in July", "May 9", "We are eleven people and would stay for two nights. Is there somewhere dry to lock the bikes?"),
  mail("linen", "Owen Park", "Order for new linen", "May 8", "Please send twelve sets of the white linen, the same as last time.", { folder: "sent" }),
  mail("fire", "Village fire service", "Fire safety visit completed", "May 4", "Thank you for showing us around. The certificate is valid for two years.", { folder: "archive" }),
];

const folders = [
  { id: "inbox", label: "Inbox", icon: InboxIcon },
  { id: "starred", label: "Starred", icon: StarIcon },
  { id: "sent", label: "Sent", icon: SendIcon },
  { id: "archive", label: "Archive", icon: ArchiveIcon },
  { id: "trash", label: "Trash", icon: Trash2Icon },
] as const;

const count = (n: number) => `${n} ${n === 1 ? "conversation" : "conversations"}`;

export function Inbox({ heading = "Alder House", threads = guesthouse, value, defaultValue = threads[0]?.id ?? "", onValueChange, onReply, onMove, className, ...props }: InboxProps) {
  const [current, setCurrent] = useAgentValue(value, defaultValue, onValueChange);
  const [list, setList] = useState(threads);
  const [folder, setFolder] = useState<InboxFolder>("inbox");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [reading, setReading] = useState(false);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState<"no" | "yes" | "failed">("no");
  const [notice, setNotice] = useState("");

  const words = query.trim().toLowerCase();
  const inFolder = (thread: InboxThread, id: InboxFolder) => (id === "starred" ? !!thread.starred && thread.folder !== "trash" : thread.folder === id);
  const visible = list.filter((thread) => inFolder(thread, folder) && `${thread.sender} ${thread.subject} ${thread.entries.map((entry) => entry.body).join(" ")}`.toLowerCase().includes(words));
  const open = visible.find((thread) => thread.id === current) ?? visible[0];
  const chosen = visible.filter((thread) => picked.includes(thread.id)).map((thread) => thread.id);
  const update = (ids: string[], change: Partial<InboxThread>) => setList((all) => all.map((thread) => (ids.includes(thread.id) ? { ...thread, ...change } : thread)));

  function openThread(id: string) {
    setCurrent(id);
    setReading(true);
    setSending("no");
    update([id], { unread: false });
  }
  function move(ids: string[], to: InboxThread["folder"], verb: string) {
    update(ids, { folder: to });
    setPicked([]);
    if (open && ids.includes(open.id)) setReading(false);
    setNotice(`${count(ids.length)} ${verb}.`);
    onMove?.(ids, to);
  }
  async function send() {
    const body = reply.trim();
    if (!open || !body) return;
    setSending("yes");
    try {
      await onReply?.(open.id, body);
      update([open.id], { time: "Just now", entries: [...open.entries, { id: `${open.id}-${open.entries.length + 1}`, author: "You", time: "Just now", body }] });
      setReply("");
      setSending("no");
      setNotice("Reply sent.");
    } catch {
      setSending("failed");
    }
  }
  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.metaKey || event.ctrlKey || event.altKey || (event.target as HTMLElement).closest("input, textarea, [role=listbox], [role=combobox]")) return;
    const at = visible.findIndex((thread) => thread.id === open?.id);
    const next = event.key === "j" ? visible[at + 1] : event.key === "k" ? visible[at - 1] : undefined;
    if (next) openThread(next.id);
    else if (event.key === "s" && open) update([open.id], { starred: !open.starred });
    else if (event.key === "e" && open) move([open.id], "archive", "archived");
    else return;
    event.preventDefault();
  }

  return (
    <section
      data-slot="inbox"
      tabIndex={-1}
      onKeyDown={onKeyDown}
      className={cn("grid min-h-dvh w-full text-sm outline-none [overflow-wrap:anywhere] md:h-dvh md:grid-cols-[20rem_minmax(0,1fr)] lg:grid-cols-[13rem_21rem_minmax(0,1fr)]", className)}
      {...props}
    >
      <p role="status" className="sr-only">{notice}</p>

      <nav aria-label="Folders" className="flex flex-col gap-0.5 border-e border-border bg-sidebar p-3 max-lg:hidden">
        <h1 className="px-2.5 pt-1 pb-4 text-base font-medium">{heading}</h1>
        {folders.map(({ id, label, icon: Icon }) => {
          const unread = id === "inbox" ? list.filter((thread) => thread.folder === "inbox" && thread.unread).length : 0;
          return (
            <button
              key={id}
              type="button"
              aria-current={folder === id ? "page" : undefined}
              onClick={() => {
                setFolder(id);
                setPicked([]);
              }}
              className="flex h-9 cursor-default items-center gap-3 rounded-lg px-2.5 text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current]:bg-sidebar-accent aria-[current]:text-foreground"
            >
              <Icon className="size-4" aria-hidden />
              {label}
              {unread ? <span className="ms-auto text-[13px] tabular-nums">{unread}<span className="sr-only"> unread</span></span> : null}
            </button>
          );
        })}
        <p className="mt-auto px-2.5 text-xs/5 text-muted-foreground">
          J and K move through mail, S adds a star, E archives.
        </p>
      </nav>

      <div className={cn("flex min-h-0 min-w-0 flex-col border-e border-border bg-card", reading && "max-md:hidden")}>
        <div className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
          {chosen.length ? (
            <>
              <Checkbox aria-label="Select everything" checked={chosen.length === visible.length} indeterminate={chosen.length < visible.length} onCheckedChange={(on) => setPicked(on ? visible.map((thread) => thread.id) : [])} />
              <span className="me-auto ms-1 tabular-nums">{chosen.length} selected</span>
              <Button variant="ghost" size="sm" aria-label="Archive selected" onClick={() => move(chosen, "archive", "archived")}>Archive</Button>
              <Button variant="ghost" size="sm" aria-label="Delete selected" onClick={() => move(chosen, "trash", "moved to trash")}>Delete</Button>
            </>
          ) : (
            <>
              <InputGroup leading={<SearchIcon />} className="min-w-0 flex-1">
                <Input type="search" aria-label="Search mail" placeholder="Search" value={query} onValueChange={setQuery} />
              </InputGroup>
              <div className="w-28 shrink-0 lg:hidden">
                <Select aria-label="Folder" value={folder} onValueChange={(next) => setFolder((next ?? "inbox") as InboxFolder)} options={folders.map(({ id, label }) => ({ value: id, label }))} />
              </div>
            </>
          )}
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto">
          {visible.map((thread) => (
            <li key={thread.id} className={cn("group/mail relative grid grid-cols-[1rem_minmax(0,1fr)] gap-x-3 border-b border-border px-4 py-3.5 transition-colors hover:bg-accent/60", thread.id === open?.id && "md:bg-accent")}>
              <span className="relative z-1 pt-0.5">
                {thread.unread ? <span role="img" aria-label="Unread" className={cn("absolute start-1 top-1.5 size-2 rounded-full bg-brand group-focus-within/mail:hidden pointer-fine:group-hover/mail:hidden", chosen.length && "hidden")} /> : null}
                <Checkbox
                  aria-label={`Select ${thread.subject}`}
                  className={cn(!chosen.length && "opacity-0 group-focus-within/mail:opacity-100 pointer-fine:group-hover/mail:opacity-100")}
                  checked={picked.includes(thread.id)}
                  onCheckedChange={(on) => setPicked(on ? [...picked, thread.id] : picked.filter((id) => id !== thread.id))}
                />
              </span>
              <button type="button" aria-pressed={thread.id === open?.id} onClick={() => openThread(thread.id)} className="min-w-0 cursor-default text-start outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring">
                <span className="flex items-baseline justify-between gap-3">
                  <span className={cn("truncate", thread.unread && "font-semibold")}>{thread.sender}</span>
                  <span className="shrink-0 text-[13px] text-muted-foreground tabular-nums">{thread.time}</span>
                </span>
                <span className="mt-0.5 flex items-center gap-2">
                  <span className={cn("min-w-0 flex-1 truncate", thread.unread && "font-medium")}>{thread.subject}</span>
                  {thread.entries.some((entry) => entry.files) ? <PaperclipIcon role="img" aria-label="Has a file" className="size-3.5 text-muted-foreground" /> : null}
                  {thread.starred ? <StarIcon role="img" aria-label="Starred" className="size-3.5 fill-current text-chart-3" /> : null}
                </span>
                <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">{thread.entries.at(-1)?.body}</span>
              </button>
            </li>
          ))}
          {visible.length ? null : <EmptyState className="py-16" title={words ? "Nothing matches" : "Nothing here"} description={words ? "Try another word." : undefined} />}
        </ul>
      </div>

      <article className={cn("flex min-h-0 min-w-0 flex-col bg-card", !reading && "max-md:hidden")}>
        {open ? (
          <>
            <div className="flex h-14 shrink-0 items-center gap-1 border-b border-border px-3 sm:px-5">
              <Button variant="ghost" className="me-auto md:hidden" onClick={() => setReading(false)}>
                <ArrowLeftIcon className="rtl:-scale-x-100" /> Back
              </Button>
              <Button variant="ghost" size="icon" className="md:ms-auto" aria-label={open.starred ? "Remove the star" : "Add a star"} aria-pressed={!!open.starred} onClick={() => update([open.id], { starred: !open.starred })}>
                <StarIcon className={cn(open.starred && "fill-current text-chart-3")} />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Mark as unread" onClick={() => update([open.id], { unread: true })}>
                <MailIcon />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Archive this conversation" onClick={() => move([open.id], "archive", "archived")}>
                <ArchiveIcon />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Delete this conversation" onClick={() => move([open.id], "trash", "moved to trash")}>
                <Trash2Icon />
              </Button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className="mx-auto max-w-2xl px-4 py-7 sm:px-8">
                <h2 className="text-2xl font-medium tracking-tight text-balance">{open.subject}</h2>
                <ol className="mt-3">
                  {open.entries.map((entry) => (
                    <li key={entry.id} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3.5 border-b border-border py-6 last:border-0">
                      <Avatar name={entry.author} />
                      <div>
                        <p className="flex items-baseline justify-between gap-3">
                          <span className="font-medium">{entry.author}</span>
                          <span className="text-[13px] text-muted-foreground tabular-nums">{entry.time}</span>
                        </p>
                        <p className="mt-1.5 leading-6 text-pretty">{entry.body}</p>
                        {entry.files?.map((file) => (
                          <a key={file.name} href={file.href} download className="mt-3.5 inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-[13px] transition-colors outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring">
                            <PaperclipIcon className="size-3.5 text-muted-foreground" aria-hidden />
                            {file.name} <span className="text-muted-foreground tabular-nums">{file.size}</span>
                          </a>
                        ))}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
            {onReply ? (
              <form
                method="post"
                className="mx-auto w-full max-w-2xl shrink-0 px-4 pb-5 sm:px-8"
                onSubmit={(event) => {
                  event.preventDefault();
                  void send();
                }}
              >
                <Textarea aria-label={`Reply to ${open.sender}`} rows={2} placeholder={`Reply to ${open.sender.split(" ")[0]}`} value={reply} onChange={(event) => setReply(event.target.value)} />
                <div className="mt-2 flex items-center justify-end gap-3">
                  {sending === "failed" ? <p role="alert" className="text-[13px] text-destructive">The reply was not sent. Try again.</p> : null}
                  <Button type="submit" loading={sending === "yes"} disabled={!reply.trim()}>Send</Button>
                </div>
              </form>
            ) : null}
          </>
        ) : (
          <EmptyState className="m-auto" title="Nothing to read" description="Choose another folder." />
        )}
      </article>
    </section>
  );
}
