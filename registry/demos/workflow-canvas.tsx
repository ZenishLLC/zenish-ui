"use client";

import { FileSearchIcon, InboxIcon, MailIcon, ShieldCheckIcon, UserIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { WorkflowCanvas, type WorkflowEdge, type WorkflowNode } from "@/components/ai/workflow-canvas";

const start: WorkflowNode[] = [
  { id: "mail", x: 0, y: 90, title: "New claim", detail: "Claims inbox", icon: <InboxIcon />, state: "done" },
  { id: "read", x: 270, y: 90, title: "Read claim", detail: "3 documents", icon: <FileSearchIcon />, state: "running" },
  { id: "auto", x: 550, y: 10, title: "Check policy", detail: "Policy 12", icon: <ShieldCheckIcon />, state: "idle" },
  { id: "person", x: 550, y: 170, title: "Assign review", detail: "Claims team", icon: <UserIcon />, state: "idle" },
  { id: "reply", x: 820, y: 90, title: "Send reply", detail: "By email", icon: <MailIcon />, state: "idle" },
];
const lines: WorkflowEdge[] = [
  { from: "mail", to: "read" },
  { from: "read", to: "auto", label: "clear" },
  { from: "read", to: "person", label: "unsure" },
  { from: "auto", to: "reply" },
  { from: "person", to: "reply" },
];

export default function WorkflowCanvasDemo() {
  const [vertical, setVertical] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 760px)");
    const update = () => setVertical(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const [nodes, setNodes] = useState(start);
  const [edges, setEdges] = useState(lines);
  return (
    <div className="p-4 sm:p-8">
      <WorkflowCanvas
        className="h-[min(42rem,90dvh)] md:h-[28rem]"
        direction={vertical ? "down" : "right"}
        label="Insurance claim"
        nodes={vertical ? nodes.map((n) => ({ ...n, x: n.y, y: n.x / 2 })) : nodes}
        edges={edges}
        onNodesChange={(next) => setNodes(vertical ? next.map((n) => ({ ...n, x: n.y * 2, y: n.x })) : next)}
        onConnect={(edge) => setEdges((list) => [...list, edge])}
        onDelete={(id) => {
          setNodes((list) => list.filter((node) => node.id !== id));
          setEdges((list) => list.filter((edge) => edge.from !== id && edge.to !== id));
        }}
      />
    </div>
  );
}
