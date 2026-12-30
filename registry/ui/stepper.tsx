import { CheckIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type StepperProps = Omit<ComponentProps<"ol">, "children"> & {
  steps: { title: ReactNode; description?: ReactNode }[];
  /** Index of the active step. Pass `steps.length` when all are done. */
  current: number;
  orientation?: "horizontal" | "vertical";
};

export function Stepper({ className, steps, current, orientation = "horizontal", ...props }: StepperProps) {
  const vertical = orientation === "vertical";
  return (
    <ol data-slot="stepper" className={cn("flex w-full", vertical ? "flex-col" : "items-start", className)} {...props}>
      {steps.map((step, i) => {
        const state = i < current ? "done" : i === current ? "active" : "next";
        const last = i === steps.length - 1;
        return (
          <li key={i} aria-current={state === "active" ? "step" : undefined} className={cn("relative flex", vertical ? "gap-3 pb-6 last:pb-0" : "flex-1 flex-col items-center gap-2 text-center")}>
            {last ? null : (
              <span aria-hidden className={cn("absolute overflow-hidden rounded-full bg-foreground/12", vertical ? "start-[11px] top-7 bottom-1 w-0.5" : "start-[calc(50%+18px)] end-[calc(-50%+18px)] top-[11px] h-0.5")}>
                <span className={cn("absolute inset-0 origin-top-left bg-brand transition-transform duration-500 ease-out rtl:origin-top-right", state === "done" ? "scale-100" : vertical ? "scale-y-0" : "scale-x-0")} />
              </span>
            )}
            <span
              className={cn(
                "grid size-6 shrink-0 place-items-center rounded-full text-xs font-medium tabular-nums transition-[background-color,color,box-shadow] duration-300 ease-out",
                state === "done" && "bg-brand text-brand-foreground",
                state === "active" && "bg-card text-brand shadow-[inset_0_0_0_1.5px_var(--brand),0_0_0_4px_color-mix(in_oklab,var(--brand)_14%,transparent)]",
                state === "next" && "bg-foreground/8 text-muted-foreground",
              )}
            >
              {state === "done" ? <CheckIcon className="size-3.5" strokeWidth={2.5} /> : i + 1}
            </span>
            <span className={cn("flex flex-col", vertical && "pt-0.5")}>
              <span className={cn("text-[13px] font-medium text-balance", state === "next" && "text-muted-foreground")}>
                {step.title}
                <span className="sr-only">{state === "done" ? ", done" : ""}</span>
              </span>
              {step.description ? <span className="text-xs text-pretty text-muted-foreground">{step.description}</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
