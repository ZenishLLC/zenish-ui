"use client";
import { type ComponentProps } from "react";
import { CircleCheckIcon, ChevronRightIcon } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Collapsible } from "@base-ui/react/collapsible";
export type ReasoningStepsProps = Omit<ComponentProps<"div">, keyof ReasoningStepsData> & ReasoningStepsData;
type ReasoningStepsData = { steps: { label: string; detail: string; active?: boolean }[] };
export function ReasoningSteps({ steps, className, ...props }: ReasoningStepsProps) {
  return (
    <Card data-slot="reasoning-steps" className={cn("w-full max-w-md divide-y text-sm wrap-anywhere", className)} {...props}>
      {steps.map((s) => (
        <Collapsible.Root key={s.label} className="px-(--pad) py-1">
          <Collapsible.Trigger className="group flex min-h-11 w-full items-center gap-3 text-start">
            <span className="shrink-0">
              {s.active ? (
                <Spinner className="text-brand" />
              ) : (
                <CircleCheckIcon className="size-4 text-muted-foreground" />
              )}
            </span>
            {s.label}
            <ChevronRightIcon className="ms-auto size-3.5 shrink-0 text-muted-foreground transition-transform group-aria-expanded:rotate-90" />
          </Collapsible.Trigger>
          <Collapsible.Panel className="ps-7 pb-3 text-[13px] leading-5 text-muted-foreground">{s.detail}</Collapsible.Panel>
        </Collapsible.Root>
      ))}
    </Card>
  );
}
