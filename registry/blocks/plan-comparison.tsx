"use client";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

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
  return (
    <section
      data-slot="plan-comparison"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-4xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <table className="mt-8 w-full table-fixed text-start text-xs sm:text-sm">
        <thead>
          <tr>
            <th className="w-[32%] py-4 text-start font-medium">Features</th>
            {plans.map((p) => (
              <th key={p} className="font-medium">
                {p}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, ...cells]) => (
            <tr key={name} className="border-t text-center">
              <th scope="row" className="py-5 text-start font-medium">
                {name}
              </th>
              {cells.map((v, i) => (
                <td key={i} className={cn(i === 1 && "bg-tray")}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
