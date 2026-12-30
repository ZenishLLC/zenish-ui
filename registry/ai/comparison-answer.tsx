"use client";
import { type ComponentProps } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type ComparisonAnswerProps = Omit<ComponentProps<"div">, keyof ComparisonAnswerData> & ComparisonAnswerData;
type ComparisonAnswerData = { options: string[]; rows: { label: string; values: string[] }[]; recommendation: string };
export function ComparisonAnswer({ options, rows, recommendation, className, ...props }: ComparisonAnswerProps) {
  return (
    <Card
      data-slot="comparison-answer"
      className={cn("w-full max-w-md text-sm tabular-nums wrap-anywhere", className)}
      {...props}
    >
      <table className="w-full table-fixed text-start text-[13px]">
        <thead>
          <tr>
            <th className="py-3.5 ps-(--pad) text-start font-medium">Feature</th>
            {options.map((o) => (
              <th key={o} className="px-1 last:pe-(--pad) text-start font-medium">
                {o}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-t">
              <th scope="row" className="py-3 ps-(--pad) text-start font-normal text-muted-foreground">
                {r.label}
              </th>
              {r.values.map((v, i) => (
                <td key={i} className="px-1 last:pe-(--pad)">
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t px-(--pad) py-4 text-pretty leading-6">{recommendation}</p>
    </Card>
  );
}
