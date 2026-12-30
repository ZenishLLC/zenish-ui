"use client";
import { type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type AgentAvatarProps = Omit<ComponentProps<"span">, keyof AgentAvatarData> & AgentAvatarData;
type AgentAvatarData = { name: string; state?: "idle" | "working" | "sleeping" };
export function AgentAvatar({ name, state = "idle", className, ...props }: AgentAvatarProps) {
  const seed = Array.from(name).reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
  const tones = ["text-chart-1", "text-chart-5", "text-chart-4", "text-chart-2", "text-chart-3"];
  const sun = 12 + ((seed >>> 5) % 16);
  const ridge = 14 + ((seed >>> 9) % 9);
  const shore = 22 + ((seed >>> 13) % 10);
  return (
    <span
      data-slot="agent-avatar"
      className={cn("relative inline-flex size-9 shrink-0 rounded-full", tones[(seed >>> 4) % tones.length], className)}
      {...props}
    >
      <svg role="img" aria-label={name + ", " + state} viewBox="0 0 40 40" className="size-full overflow-hidden rounded-full bg-card" fill="currentColor">
        <rect width="40" height="40" opacity=".13" />
        {state === "sleeping" ? (
          <path transform={`translate(${sun} 11)`} d="M1-5A5.5 5.5 0 1 0 5 2A5 5 0 0 1 1-5" />
        ) : (
          <circle cx={sun} cy={11} r={4.5} />
        )}
        <g transform={seed % 2 ? "translate(40 0) scale(-1 1)" : undefined}>
          <path d={`M0 ${ridge} Q10 ${ridge - 3} 40 30V40H0Z`} opacity=".52" />
          <path d={`M0 34 C12 ${shore} 22 18 40 ${38 - ridge}V40H0Z`} />
        </g>
      </svg>
      {state === "working" && <span aria-hidden className="absolute end-0 bottom-0 size-[24%] rounded-full bg-brand ring-2 ring-card" />}
    </span>
  );
}
