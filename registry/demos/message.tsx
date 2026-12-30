"use client";
import { LayersIcon } from "lucide-react";
import { Message } from "@/components/ai/message";
export default function MessageDemo() {
  return (
    <div className="grid w-full max-w-sm gap-5">
      <Message author="user" text="What changed in the last release?" />
      <Message
        author="assistant"
        avatar={<LayersIcon className="mt-1 size-4 shrink-0" />}
        text="You can now pin saved searches and share them with teammates. I also fixed the shortcut for opening search."
      />
    </div>
  );
}
