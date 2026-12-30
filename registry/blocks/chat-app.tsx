"use client";

import { SquarePenIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AgentAvatar } from "@/components/ai/agent-avatar";
import { ResponseFeedback } from "@/components/ai/response-feedback";
import { ChatHistory } from "@/components/ai/chat-history";
import { Message } from "@/components/ai/message";
import { MessageActions } from "@/components/ai/message-actions";
import { MessageScroller } from "@/components/ai/message-scroller";
import { ModelPicker } from "@/components/ai/model-picker";
import { PromptInput } from "@/components/ai/prompt-input";
import { SourceCards } from "@/components/ai/source-cards";
import { SuggestionChips } from "@/components/ai/suggestion-chips";
import { ToolCall } from "@/components/ai/tool-call";
import { Button } from "@/components/ui/button";
import { Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";

export type ChatTurn = {
  id: string;
  author: "user" | "assistant";
  text: string;
  tool?: { name: string; input: string; output: string; duration: string };
  sources?: { title: string; site: string; href: string; excerpt?: string }[];
};
export type ChatAppProps = {
  name?: string;
  chats?: { id: string; label: string; group: string }[];
  defaultTurns?: ChatTurn[];
  suggestions?: string[];
  models?: { id: string; name: string; detail: string }[];
  /** Yields the reply piece by piece. Stop when `signal` aborts. */
  reply?: (text: string, options: { model: string; signal: AbortSignal }) => AsyncIterable<string>;
};

const defaultChats = [
  { id: "ferry", label: "Ferry times to the islands", group: "Today" },
  { id: "menu", label: "Menu for eight guests", group: "Today" },
  { id: "hike", label: "Packing list for North Ridge", group: "Yesterday" },
  { id: "maps", label: "Printing the trail map", group: "Yesterday" },
  { id: "lease", label: "Questions about my lease", group: "Last week" },
  { id: "tiles", label: "Bathroom tile options", group: "Last week" },
];
const defaultTurns: ChatTurn[] = [
  { id: "1", author: "user", text: "Can I cycle on Galiano this Saturday?" },
  {
    id: "2",
    author: "assistant",
    text: "Yes. The first ferry out and last one back give you seven hours on Galiano. Bikes board first, so arrive 30 minutes early.",
    tool: { name: "Checked ferry times", input: "Tsawwassen to Galiano, Saturday, bicycle", output: "3 sailings out, 2 sailings back", duration: "0.8 s" },
    sources: [
      { title: "Winter schedule", site: "Island Ferries", href: "#timetable", excerpt: "Saturday sailings." },
      { title: "Bike guide", site: "Island Ferries", href: "#bikes", excerpt: "Fees and racks." },
    ],
  },
  { id: "3", author: "user", text: "How much riding can I fit in?" },
  { id: "4", author: "assistant", text: "Allow four hours for riding. That leaves time for lunch, a stop at the beach and an hour to get back to the dock." },
];
const defaultModels = [
  { id: "fast", name: "Fast", detail: "Everyday questions" },
  { id: "large", name: "Large", detail: "Harder problems" },
];

function ChatSidebar({ name, chats, chat, onOpen }: { name: string; chats: NonNullable<ChatAppProps["chats"]>; chat: string; onOpen: (id: string) => void }) {
  const { setMobileOpen } = useSidebar();
  const select = (id: string) => {
    setMobileOpen(false);
    onOpen(id);
  };
  return (
    <Sidebar className="group/history">
      <SidebarHeader>
        <div className="flex h-10 items-center justify-between gap-2 px-1 group-data-collapsed/history:justify-center">
          <span className="flex min-w-0 items-center gap-2.5 text-sm font-medium group-data-collapsed/history:hidden">
            <AgentAvatar name={name} aria-hidden className="size-7" />
            <span className="truncate">{name}</span>
          </span>
          <Button variant="ghost" size="icon" aria-label="New chat" onClick={() => select("new")}>
            <SquarePenIcon />
          </Button>
        </div>
      </SidebarHeader>
      <SidebarContent className="group-data-collapsed/history:hidden">
        <ChatHistory items={chats} value={chat} onValueChange={select} />
      </SidebarContent>
    </Sidebar>
  );
}

/** Stands in for a model so the block works before it is wired up. */
async function* sample(text: string, { signal }: { signal: AbortSignal }) {
  const words = `This is a sample reply to “${text}”. Pass a reply function that yields text from your model, and it will stream here in the same way. People can stop it at any point.`.split(" ");
  for (const word of words) {
    await new Promise((done) => setTimeout(done, 45));
    if (signal.aborted) return;
    yield `${word} `;
  }
}

export function ChatApp({ name = "Harbor", chats = defaultChats, defaultTurns: start = defaultTurns, suggestions = ["What is open on Sunday?", "Plan the day", "Where can I rent a helmet?"], models = defaultModels, reply = sample }: ChatAppProps) {
  const [turns, setTurns] = useState(start);
  const [chat, setChat] = useState(chats[0]?.id ?? "");
  const [draft, setDraft] = useState("");
  const [model, setModel] = useState(models[0]?.id ?? "");
  const [streaming, setStreaming] = useState<string>();
  const run = useRef<AbortController>(undefined);
  const count = useRef(0);
  useEffect(() => () => run.current?.abort(), []);

  const open = (id: string) => {
    run.current?.abort();
    setStreaming(undefined);
    setChat(id);
    setTurns(id === chats[0]?.id ? start : []);
  };
  const send = async (text: string) => {
    if (!text.trim() || streaming) return;
    const id = `reply-${++count.current}`;
    const controller = new AbortController();
    run.current = controller;
    setDraft("");
    setTurns((list) => [...list, { id: `${id}-ask`, author: "user", text }, { id, author: "assistant", text: "" }]);
    setStreaming(id);
    const add = (piece: string) => setTurns((list) => list.map((turn) => (turn.id === id ? { ...turn, text: turn.text + piece } : turn)));
    try {
      for await (const piece of reply(text, { model, signal: controller.signal })) {
        if (controller.signal.aborted) break;
        add(piece);
      }
    } catch {
      if (!controller.signal.aborted) add("The reply stopped because the connection dropped. Send your message again to retry.");
    } finally {
      if (run.current === controller) setStreaming(undefined);
    }
  };
  const composer = (
    <PromptInput
      className="max-w-none"
      value={draft}
      onValueChange={setDraft}
      onSend={(text) => void send(text)}
      onStop={streaming ? () => run.current?.abort() : undefined}
      placeholder={`Ask ${name} anything`}
      model={<ModelPicker models={models} value={model} onValueChange={(next) => next && setModel(next)} />}
    />
  );
  return (
    <SidebarProvider data-slot="chat-app">
      <ChatSidebar name={name} chats={chats} chat={chat} onOpen={open} />
      <SidebarInset className="overflow-hidden">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          <h1 className="truncate text-sm font-medium">{chats.find((item) => item.id === chat)?.label ?? "New chat"}</h1>
        </header>
        {turns.length ? (
          <>
            <MessageScroller className="min-h-0 flex-1 max-w-none">
              <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-2 py-2 sm:gap-6 sm:px-4 sm:py-4">
                {turns.map((turn) => (
                  <div key={turn.id} className="min-w-0">
                    {turn.tool && (
                      <ToolCall className="mb-4 max-w-none" name={turn.tool.name} state="done" input={turn.tool.input} output={turn.tool.output} duration={turn.tool.duration} />
                    )}
                    <Message author={turn.author} text={turn.text} streaming={turn.id === streaming} />
                    {turn.sources && (
                      <SourceCards className="mt-4 max-w-none grid grid-cols-2 divide-x divide-y-0 max-sm:[&>a]:p-3" sources={turn.sources} />
                    )}
                    {turn.author === "assistant" && turn.id !== streaming && (
                      <MessageActions className="mt-2" text={turn.text}><ResponseFeedback /></MessageActions>
                    )}
                  </div>
                ))}
              </div>
            </MessageScroller>
            <div className="mx-auto w-full max-w-2xl shrink-0 px-4 pb-4">
              {composer}
              <p className="mt-2 text-center text-xs text-muted-foreground">{name} can be wrong. Check anything important.</p>
            </div>
          </>
        ) : (
          <div className="mx-auto flex w-full min-h-0 max-w-2xl flex-1 flex-col justify-center-safe gap-5 overflow-y-auto px-4 pb-24">
            <h2 className="text-2xl font-medium tracking-tight">What are you planning?</h2>
            {composer}
            <SuggestionChips className="max-w-none" items={suggestions.map((label) => ({ label }))} onPick={(label) => void send(label)} />
          </div>
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}
