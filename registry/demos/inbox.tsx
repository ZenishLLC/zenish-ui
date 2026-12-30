import { Inbox } from "@/components/blocks/inbox";

const send = () => new Promise<void>((done) => setTimeout(done, 600));

export default function InboxDemo() {
  return <Inbox onReply={send} />;
}
