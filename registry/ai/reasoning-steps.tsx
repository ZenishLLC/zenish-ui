"use client";
import { type ComponentProps } from "react";
import { CircleCheckIcon, ChevronRightIcon } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { Collapsible } from "@base-ui/react/collapsible";
export type ReasoningStepsProps = Omit<ComponentProps<"div">, keyof ReasoningStepsData> & ReasoningStepsData;
type ReasoningStepsData = { steps: { label: string; detail: string; active?: boolean }[] };
export function ReasoningSteps({ steps, className, ...props }: ReasoningStepsProps) {
  return (
    <div data-slot="reasoning-steps" className={cn("w-full max-w-xs text-sm wrap-anywhere", className)} {...props}>
      {steps.map((s, i) => (
        <Collapsible.Root key={s.label} className="relative ps-7 pb-4 last:pb-0">
          {i < steps.length - 1 && <span className="absolute start-2 top-5 bottom-0 border-s" />}
          <Collapsible.Trigger className="group flex items-center gap-2 text-start">
            <span className="absolute start-0 top-0.5">
              {s.active ? (
                <Spinner className="text-brand" />
              ) : (
                <CircleCheckIcon className="size-4 text-muted-foreground" />
              )}
            </span>
            {s.label}
            <ChevronRightIcon className="size-3.5 text-muted-foreground transition-transform group-aria-expanded:rotate-90" />
          </Collapsible.Trigger>
          <Collapsible.Panel className="pt-1 text-[13px] leading-5 text-muted-foreground">{s.detail}</Collapsible.Panel>
        </Collapsible.Root>
      ))}
    </div>
  );
}
