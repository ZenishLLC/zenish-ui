"use client";
import { AutonomyDial } from "@/components/ai/autonomy-dial";
export default function AutonomyDialDemo() {
  return (
    <AutonomyDial
      defaultValue={1}
      levels={[
        { label: "Ask", description: "Confirm every action." },
        { label: "Assisted", description: "Read project files. Ask before making changes." },
        { label: "Independent", description: "Edit files in the workspace without asking." },
      ]}
    />
  );
}
