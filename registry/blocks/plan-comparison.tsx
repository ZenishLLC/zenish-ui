import { cn } from "@/lib/utils";
import { CheckIcon } from "lucide-react";
import type { ComponentProps } from "react";

export type PlanComparisonProps = Omit<ComponentProps<"section">, "heading" | "plans" | "rows"> & {
  heading?: string;
  plans?: [string, string, string];
  rows?: [string, string, string, string][];
};
export function PlanComparison({
  heading = "Compare plans",
  plans = ["Solo", "Studio", "Bindery"],
  rows = [
    ["Editors", "1", "5", "20"],
    ["Active jobs", "5", "Unlimited", "Unlimited"],
    ["Storage", "5 GB", "50 GB", "1 TB"],
    ["Proof links", "Yes", "Yes", "Yes"],
    ["Scheduling", "No", "Yes", "Yes"],
    ["Locations", "1", "1", "10"],
  ],
  className,
  ...rest
}: PlanComparisonProps) {
  const shown = (value: string) =>
    value === "Yes" ? (
      <>
        <CheckIcon className="size-4" aria-hidden />
        <span className="sr-only">Yes</span>
      </>
    ) : value === "No" ? (
      <>
        <span aria-hidden className="text-muted-foreground">–</span>
        <span className="sr-only">No</span>
      </>
    ) : (
      value
    );
  return (
    <section data-slot="plan-comparison" className={cn("mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28", className)} {...rest}>
      <h2 className="text-3xl/[1.1] font-medium tracking-[-0.03em] text-balance sm:text-4xl/[1.08]">{heading}</h2>
      <table className="mt-12 w-full table-fixed text-start text-[13px] sm:text-sm">
        <thead>
          <tr className="border-b border-foreground">
            <td className="w-[34%]" />
            {plans.map((plan) => (
              <th key={plan} scope="col" className="pb-4 text-start text-base font-medium">{plan}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, ...cells]) => (
            <tr key={name} className="border-b border-border">
              <th scope="row" className="py-4 pe-3 text-start font-normal text-muted-foreground">{name}</th>
              {cells.map((value, i) => (
                <td key={i} className="py-4 pe-3 tabular-nums">{shown(value)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
