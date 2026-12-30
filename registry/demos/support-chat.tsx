"use client";

import { SupportChat } from "@/components/blocks/support-chat";

const later = () => new Promise<void>((done) => setTimeout(done, 700));

export default function SupportChatDemo() {
  return <SupportChat onSend={later} />;
}
