import { Terminal } from "@/components/ui/terminal";

export default function TerminalDemo() {
  return (
    <Terminal
      className="max-w-md"
      title="harbor, zsh"
      lines={[
        { command: "tern routes plan --day friday" },
        { output: "Reading 48 stops", tone: "muted", after: 500 },
        { output: "Grouped into 4 routes", tone: "muted", after: 700 },
        { output: "2 stops need a time window", tone: "warning", after: 400 },
        { output: "Plan saved. Longest route is 3 h 12 min.", tone: "success", after: 600 },
      ]}
    />
  );
}
