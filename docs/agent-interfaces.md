---
title: Agent interfaces
description: Build chat, show what an agent is doing and keep people in charge.
section: Build
order: 8
---

These components take plain text and callbacks. They know nothing about your model or SDK, so they work with any of them.

[Chat app](https://zenishllc.github.io/zenish-ui/components/chat-app/ "demo")

## A streaming chat

`MessageScroller` follows new text until the reader scrolls up. `Message` shows the text as it arrives and tells screen readers once it is complete.

```tsx
"use client";

import { useState } from "react";
import { Message } from "@/components/ai/message";
import { MessageScroller } from "@/components/ai/message-scroller";
import { PromptInput } from "@/components/ai/prompt-input";

type Turn = { id: string; author: "user" | "assistant"; text: string };

export function Chat() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [replying, setReplying] = useState<string>();

  async function send(text: string) {
    const id = crypto.randomUUID();
    setTurns((all) => [...all, { id: `${id}-question`, author: "user", text }, { id, author: "assistant", text: "" }]);
    setReplying(id);
    const response = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ text }) });
    const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
    for (let part = await reader.read(); !part.done; part = await reader.read()) {
      const piece = part.value;
      setTurns((all) => all.map((turn) => (turn.id === id ? { ...turn, text: turn.text + piece } : turn)));
    }
    setReplying(undefined);
  }

  return (
    <div className="flex flex-col gap-4">
      <MessageScroller className="h-96 max-w-none">
        {turns.map((turn) => (
          <Message key={turn.id} author={turn.author} text={turn.text} streaming={turn.id === replying} />
        ))}
      </MessageScroller>
      <PromptInput className="max-w-none" onSend={send} />
    </div>
  );
}
```

`text` is shown as plain text. To show Markdown, render it with the library you already use and keep its output sanitized.

## Show the work

People trust an agent more when they can check it. Use a [tool call](https://zenishllc.github.io/zenish-ui/components/tool-call/) for each action, [reasoning steps](https://zenishllc.github.io/zenish-ui/components/reasoning-steps/) for how it got there, and [source cards](https://zenishllc.github.io/zenish-ui/components/source-cards/) for where facts came from.

[Tool call](https://zenishllc.github.io/zenish-ui/components/tool-call/ "demo")

## Keep people in charge

Ask before anything that is hard to undo. Say what will happen in the title and what it affects below it.

[Approval card](https://zenishllc.github.io/zenish-ui/components/approval-card/ "demo")

For long runs, add [run controls](https://zenishllc.github.io/zenish-ui/components/run-controls/) so people can pause or stop, and an [activity log](https://zenishllc.github.io/zenish-ui/components/activity-log/) of what already happened. The [agent console](https://zenishllc.github.io/zenish-ui/components/agent-console/) puts all of it on one screen.
