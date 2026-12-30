import { Typewriter } from "@/components/ui/typewriter";

export default function TypewriterDemo() {
  return (
    <p className="text-2xl font-medium tracking-tight">
      Send <Typewriter words={["invoices", "contracts", "payslips"]} /> in seconds
    </p>
  );
}
