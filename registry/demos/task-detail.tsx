"use client";

import { TaskDetail } from "@/components/blocks/task-detail";

const later = () => new Promise<void>((done) => setTimeout(done, 700));

export default function TaskDetailDemo() {
  return <TaskDetail onComment={later} />;
}
