"use client";

import { CheckCircle2Icon } from "lucide-react";
import { type ComponentProps } from "react";
import { SignIn } from "@/components/blocks/sign-in";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type SignInSplitProps = Omit<ComponentProps<"section">, "quote" | "credit" | "stats" | "formProps"> & {
  quote?: string;
  credit?: string;
  /** Short figures under the quote. Only show numbers you can stand behind. */
  stats?: { value: string; label: string }[];
  formProps?: ComponentProps<typeof SignIn>;
};

export function SignInSplit({
  quote = "“Every customs manifest, berth update and carrier handover is right where the morning shift expects it.”",
  credit = "Owen Park · Operations Director, Harborline Freight",
  stats = [
    { value: "14", label: "Terminals" },
    { value: "38", label: "Ports" },
    { value: "4.2M", label: "Containers tracked" },
  ],
  formProps = {},
  className,
  ...rest
}: SignInSplitProps) {
  return (
    <section
      data-slot="sign-in-split"
      className={cn(
        "grid min-h-dvh w-full bg-background text-sm [overflow-wrap:anywhere] lg:grid-cols-2",
        className,
      )}
      {...rest}
    >
      <div className="flex items-center justify-center px-5 py-10 sm:px-10">
        <SignIn
          embedded
          brand="Harborline Ops"
          heading="Welcome back"
          description="Sign in to coordinate vessels, manifests and terminal dispatch."
          {...formProps}
        />
      </div>

      <aside className="relative flex flex-col justify-between gap-8 overflow-hidden border-t border-border bg-tray p-6 sm:p-10 lg:m-3 lg:rounded-3xl lg:border lg:p-12">
        <div className="flex items-center justify-between gap-2">
          <Badge tone="outline">Operations Cloud · v4.2</Badge>
          <span className="inline-flex items-center gap-1.5 text-xs text-success">
            <CheckCircle2Icon className="size-3.5" aria-hidden /> All 14 terminals online
          </span>
        </div>

        {/* Original drawn maritime shipping-lane contour artwork */}
        <svg
          aria-hidden
          viewBox="0 0 460 280"
          className="my-auto w-full rounded-2xl border border-border bg-card p-3 shadow-xs"
          fill="none"
        >
          {/* Subtle coordinate lines */}
          {[56, 112, 168, 224].map((y) => (
            <line key={y} x1="0" y1={y} x2="460" y2={y} stroke="var(--border)" strokeDasharray="3 4" />
          ))}
          {[92, 184, 276, 368].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="280" stroke="var(--border)" strokeDasharray="3 4" />
          ))}
          {/* Topographic contour bands */}
          <path d="M-10 218 C 80 180, 145 230, 235 190 S 380 135, 470 160" stroke="var(--foreground)" strokeOpacity="0.14" strokeWidth="1.2" />
          <path d="M-10 236 C 90 198, 155 248, 245 208 S 390 155, 470 180" stroke="var(--foreground)" strokeOpacity="0.1" strokeWidth="1.2" />
          <path d="M-10 198 C 74 162, 140 208, 226 172 S 372 114, 470 140" stroke="var(--foreground)" strokeOpacity="0.18" strokeWidth="1.2" />
          {/* Active shipping route */}
          <path d="M58 196 C 140 164, 198 112, 276 118 S 354 78, 404 68" stroke="var(--brand)" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M58 196 C 145 210, 224 188, 314 146 S 368 92, 404 68" stroke="var(--chart-2)" strokeWidth="1.6" strokeDasharray="5 4" />
          {/* Waypoint nodes */}
          {[
            { x: 58, y: 196, label: "VAN" },
            { x: 214, y: 126, label: "PAN" },
            { x: 404, y: 68, label: "RTM" },
          ].map((pt) => (
            <g key={pt.label}>
              <circle cx={pt.x} cy={pt.y} r="10" fill="var(--brand)" opacity="0.14" />
              <circle cx={pt.x} cy={pt.y} r="4.5" fill="var(--brand)" />
              <text x={pt.x} y={pt.y - 14} textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="ui-monospace, monospace">
                {pt.label}
              </text>
            </g>
          ))}
        </svg>

        <div className="flex flex-col gap-5">
          <blockquote className="max-w-lg text-lg/7 font-medium tracking-tight text-balance">
            {quote}
          </blockquote>
          <p className="text-xs text-muted-foreground">{credit}</p>
          <div className="grid grid-cols-3 gap-3 border-t border-border pt-4 text-xs">
            {stats.map((stat) => (
              <div key={stat.label}><span className="block font-medium tabular-nums">{stat.value}</span><span className="text-muted-foreground">{stat.label}</span></div>
            ))}
          </div>
        </div>
      </aside>
    </section>
  );
}
