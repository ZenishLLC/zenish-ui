"use client";
import { TaskList } from "@/components/ai/task-list";
export default function TaskListDemo() {
  return (
    <TaskList
      defaultValue={["0", "1"]}
      tasks={["Read the incident report", "Reproduce the timeout", "Add a retry limit", "Run the client tests"].map(
        (label, i) => ({ label, id: String(i) }),
      )}
    />
  );
}
