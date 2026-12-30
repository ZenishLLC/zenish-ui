"use client";

import { FileSearchIcon, InboxIcon, MailIcon, ShieldCheckIcon, UserIcon } from "lucide-react";
import { useState } from "react";
import { WorkflowCanvas, type WorkflowEdge, type WorkflowNode } from "@/components/ai/workflow-canvas";

const start: WorkflowNode[] = [
  { id: "mail", x: 0, y: 90, title: "New claim", detail: "From the claims inbox", icon: <InboxIcon />, state: "done" },
  { id: "read", x: 270, y: 90, title: "Read documents", detail: "Large model", icon: <FileSearchIcon />, state: "running" },
  { id: "auto", x: 550, y: 10, title: "Check policy", detail: "Rules, version 12", icon: <ShieldCheckIcon />, state: "idle" },
  { id: "person", x: 550, y: 170, title: "Ask a person", detail: "Claims team", icon: <UserIcon />, state: "idle" },
  { id: "reply", x: 820, y: 90, title: "Send decision", detail: "By email", icon: <MailIcon />, state: "idle" },
];
const lines: WorkflowEdge[] = [
  { from: "mail", to: "read" },
  { from: "read", to: "auto", label: "clear" },
  { from: "read", to: "person", label: "unsure" },
  { from: "auto", to: "reply" },
  { from: "person", to: "reply" },
];

export default function WorkflowCanvasDemo() {
  const [nodes, setNodes] = useState(start);
  const [edges, setEdges] = useState(lines);
  return (
    <div className="p-4 sm:p-8">
    <WorkflowCanvas
      className="h-[30rem]"
      label="Insurance claim"
      nodes={nodes}
      edges={edges}
      onNodesChange={setNodes}
      onConnect={(edge) => setEdges((list) => [...list, edge])}
      onDelete={(id) => {
        setNodes((list) => list.filter((node) => node.id !== id));
        setEdges((list) => list.filter((edge) => edge.from !== id && edge.to !== id));
      }}
    />
    </div>
  );
}
