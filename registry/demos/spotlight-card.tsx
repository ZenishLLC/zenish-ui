import { SpotlightCard } from "@/components/ui/spotlight-card";

const plans = [
  { name: "Day pass", price: "$18", text: "Any desk, from 8 until 8." },
  { name: "Month", price: "$240", text: "A desk of your own and a locker." },
];

export default function SpotlightCardDemo() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-3">
      {plans.map((plan) => (
        <SpotlightCard key={plan.name}>
          <div className="flex h-44 flex-col p-5">
            <p className="font-medium">{plan.name}</p>
            <p className="mt-0.5 text-[13px] text-pretty text-muted-foreground">{plan.text}</p>
            <p className="mt-auto text-2xl font-medium tracking-[-0.02em] tabular-nums">{plan.price}</p>
          </div>
        </SpotlightCard>
      ))}
    </div>
  );
}
