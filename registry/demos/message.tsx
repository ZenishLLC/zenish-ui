"use client";
import { AgentAvatar } from "@/components/ai/agent-avatar";
import { MessageActions } from "@/components/ai/message-actions";
import { Message } from "@/components/ai/message";
export default function MessageDemo() {
  const reply = "You can now pin a saved search and share it with your team. The search shortcut works again, too.";
  return (
    <div className="grid w-full max-w-sm gap-5">
      <Message author="user" text="What changed in the last release?" />
      <Message
        author="assistant"
        avatar={<AgentAvatar name="Scout" className="size-6" />}
        text={reply}
      />
      <MessageActions className="ms-9 -mt-3" text={reply} />
    </div>
  );
}
