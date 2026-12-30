"use client";
import { type ComponentProps } from "react";
import { MoonIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type AgentAvatarProps = Omit<ComponentProps<"span">, keyof AgentAvatarData> & AgentAvatarData;
type AgentAvatarData = { name: string; state?: "idle" | "working" | "sleeping" };
export function AgentAvatar({ name, state = "idle", className, ...props }: AgentAvatarProps) {
  const seed = Array.from(name).reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
  const count = 5 + (seed % 7);
  return (
    <span
      data-slot="agent-avatar"
      className={cn("relative inline-flex size-9 shrink-0 rounded-xl bg-foreground/5 p-1", className)}
      {...props}
    >
      <svg
        role="img"
        aria-label={name + ", " + state}
        viewBox="0 0 40 40"
        className={cn(
          "size-full",
          state === "working" && "animate-breathe text-brand",
          state === "sleeping" && "text-muted-foreground",
        )}
      >
        {Array.from({ length: count }, (_, i) => (
          <rect
            key={i}
            x={18 - (seed % 3) / 2}
            y={4 + (i % 2) * 2}
            width={4 + (seed % 3)}
            height={9 + (seed % 6)}
            rx={seed % 4}
            fill="currentColor"
            transform={"rotate(" + (i * 360) / count + " 20 20)"}
          />
        ))}
      </svg>
      {state === "sleeping" && <MoonIcon className="absolute end-0 bottom-0 size-4 rounded-full bg-card p-0.5" />}
    </span>
  );
}
