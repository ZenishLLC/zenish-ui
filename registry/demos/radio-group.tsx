"use client";

import { RadioGroup } from "@/components/ui/radio-group";

const plans = [
  { value: "solo", label: "Solo", description: "One person, 3 projects", trailing: "$9" },
  { value: "team", label: "Team", description: "Up to 10 people, unlimited projects", trailing: "$29" },
  { value: "company", label: "Company", description: "Single sign-on and audit log", trailing: "$99" },
];

export default function RadioGroupDemo() {
  return <RadioGroup aria-label="Plan" variant="cards" options={plans} defaultValue="team" className="max-w-80" />;
}
