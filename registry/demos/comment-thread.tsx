"use client";

import { CommentThread } from "@/components/blocks/comment-thread";

const later = () => new Promise<void>((done) => setTimeout(done, 700));

export default function CommentThreadDemo() {
  return <CommentThread onSend={later} />;
}
