import { Typewriter } from "@/components/ui/typewriter";

export default function TypewriterDemo() {
  return (
    <p className="text-2xl font-medium tracking-tight">
      Send <Typewriter className="text-brand" words={["invoices", "contracts", "payslips"]} /> in seconds
    </p>
  );
}
