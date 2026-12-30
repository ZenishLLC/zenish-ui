"use client";

import { SquarePenIcon } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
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
import { Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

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
  { id: "lease", label: "Questions about my lease", group: "Last week" },
  { id: "tiles", label: "Bathroom tile options", group: "Last week" },
];
const defaultTurns: ChatTurn[] = [
  { id: "1", author: "user", text: "Can I get to Galiano and back on Saturday with a bike?" },
  {
    id: "2",
    author: "assistant",
    text: "Yes. Take the 9:25 boat out and the 17:40 back. That gives you about seven hours on the island. Bikes board first, so be at the terminal 30 minutes early. Saturday looks dry until evening.",
    tool: { name: "Search timetables", input: "Tsawwassen to Galiano, Saturday, bicycle", output: "3 sailings out, 2 sailings back", duration: "0.8 s" },
    sources: [
      { title: "Winter timetable", site: "Island ferries", href: "#timetable", excerpt: "Saturday sailings and boarding times." },
      { title: "Travelling with a bike", site: "Island ferries", href: "#bikes", excerpt: "Fees, racks and where to line up." },
    ],
  },
];
const defaultModels = [
  { id: "fast", name: "Fast", detail: "Everyday questions" },
  { id: "large", name: "Large", detail: "Harder problems" },
];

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
  const extras = (turn: ChatTurn): ReactNode => (
    <>
      {turn.tool ? <ToolCall className="mb-3 max-w-none" name={turn.tool.name} state="done" input={turn.tool.input} output={turn.tool.output} duration={turn.tool.duration} defaultValue={false} /> : null}
    </>
  );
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
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex h-8 items-center justify-between ps-2">
            <span className="font-medium">{name}</span>
            <Button variant="ghost" size="icon-sm" aria-label="New chat" onClick={() => open("new")}>
              <SquarePenIcon />
            </Button>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <ChatHistory items={chats} value={chat} onValueChange={open} />
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="overflow-hidden">
        <header className="flex h-12 shrink-0 items-center gap-2 px-3">
          <SidebarTrigger />
          <h1 className="truncate text-[13px] font-medium">{chats.find((item) => item.id === chat)?.label ?? "New chat"}</h1>
        </header>
        {turns.length ? (
          <>
            <MessageScroller className="min-h-0 flex-1 max-w-none">
              <div className="mx-auto flex w-full max-w-2xl flex-col gap-7 px-4 pt-4 pb-8">
                {turns.map((turn) => (
                  <div key={turn.id} className="min-w-0">
                    {extras(turn)}
                    <Message className="max-w-none" author={turn.author} text={turn.text} streaming={turn.id === streaming} actions={turn.author === "assistant" && turn.id !== streaming ? <MessageActions text={turn.text} /> : undefined} />
                    {turn.sources ? <SourceCards className="mt-3 max-w-none" sources={turn.sources} /> : null}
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
          <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-5 px-4 pb-24">
            <h2 className="text-2xl font-medium tracking-tight">What are you planning?</h2>
            {composer}
            <SuggestionChips className="max-w-none" items={suggestions.map((label) => ({ label }))} onPick={(label) => void send(label)} />
          </div>
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}
