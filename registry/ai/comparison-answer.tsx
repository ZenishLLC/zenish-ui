"use client";
import { type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type ComparisonAnswerProps = Omit<ComponentProps<"div">, keyof ComparisonAnswerData> & ComparisonAnswerData;
type ComparisonAnswerData = { options: string[]; rows: { label: string; values: string[] }[]; recommendation: string };
export function ComparisonAnswer({ options, rows, recommendation, className, ...props }: ComparisonAnswerProps) {
  return (
    <div
      data-slot="comparison-answer"
      className={cn("w-full max-w-sm text-sm tabular-nums wrap-anywhere", className)}
      {...props}
    >
      <table className="w-full table-fixed text-start text-[13px]">
        <thead>
          <tr>
            <th className="py-2 text-start font-medium">Feature</th>
            {options.map((o) => (
              <th key={o} className="px-1 text-start font-medium">
                {o}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-t">
              <th scope="row" className="py-2.5 text-start font-normal text-muted-foreground">
                {r.label}
              </th>
              {r.values.map((v, i) => (
                <td key={i} className="px-1">
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 rounded-xl bg-brand/7 p-3 leading-5">{recommendation}</p>
    </div>
  );
}
