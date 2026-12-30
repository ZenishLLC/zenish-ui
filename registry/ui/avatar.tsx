"use client";

import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const sizes = { xs: "size-5 text-[9px]", sm: "size-6 text-[10px]", md: "size-8 text-xs", lg: "size-10 text-sm", xl: "size-14 text-lg" };
const presence = { online: "bg-success", away: "bg-chart-3", busy: "bg-destructive", offline: "bg-muted-foreground" };
const tints = ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5"];

const hash = (text: string) => [...text].reduce((sum, char) => Math.imul(sum ^ char.charCodeAt(0), 16777619) >>> 0, 2166136261) >>> 13;
const initials = (name: string) => {
  const words = name.trim().split(/\s+/);
  return ((words[0]?.[0] ?? "") + (words.length > 1 ? (words.at(-1)?.[0] ?? "") : "")).toUpperCase();
};

export type AvatarProps = Omit<ComponentProps<typeof AvatarPrimitive.Root>, "children"> & {
  /** Used for the initials, the tint and the accessible name. */
  name: string;
  src?: string;
  size?: keyof typeof sizes;
  shape?: "circle" | "square";
  status?: keyof typeof presence;
};

export function Avatar({ className, name, src, size = "md", shape = "circle", status, style, ...props }: AvatarProps) {
  const round = shape === "circle" ? "rounded-full" : "rounded-[28%]";
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      role="img"
      aria-label={status ? `${name}, ${status}` : name}
      className={cn("relative inline-flex shrink-0 font-medium select-none", sizes[size], round, className)}
      style={{ "--tint": `var(${tints[hash(name) % tints.length]})`, ...(typeof style === "object" ? style : {}) } as React.CSSProperties}
      {...props}
    >
      {src ? <AvatarPrimitive.Image src={src} alt="" className={cn("size-full object-cover", round)} /> : null}
      <AvatarPrimitive.Fallback
        aria-hidden
        className={cn(
          "grid size-full place-items-center bg-[color-mix(in_oklab,var(--tint)_20%,var(--card))] text-[color-mix(in_oklab,var(--tint)_38%,var(--foreground))]",
          round,
        )}
      >
        {initials(name)}
      </AvatarPrimitive.Fallback>
      {status ? <span className={cn("absolute end-0 bottom-0 size-[28%] rounded-full ring-2 ring-card", presence[status])} aria-hidden /> : null}
    </AvatarPrimitive.Root>
  );
}

export type AvatarGroupProps = ComponentProps<"div"> & {
  people: { name: string; src?: string }[];
  /** Extra people collapse into a count. */
  max?: number;
  size?: keyof typeof sizes;
  trailing?: ReactNode;
};

/** Overlapping avatars that spread apart on hover. */
export function AvatarGroup({ className, people, max = 4, size = "md", trailing, ...props }: AvatarGroupProps) {
  const extra = people.length - max;
  return (
    <div data-slot="avatar-group" className={cn("group/avatars flex items-center", className)} {...props}>
      {people.slice(0, max).map((person) => (
        <Avatar
          key={person.name}
          {...person}
          size={size}
          className="ring-2 ring-card transition-[margin] duration-250 ease-out not-first:-ms-1 group-hover/avatars:not-first:ms-0.5"
        />
      ))}
      {extra > 0 ? (
        <span
          role="img"
          aria-label={`${extra} more`}
          className={cn("-ms-1 grid place-items-center rounded-full bg-secondary font-medium text-secondary-foreground tabular-nums ring-2 ring-card transition-[margin] duration-250 ease-out group-hover/avatars:ms-0.5", sizes[size])}
        >
          +{extra}
        </span>
      ) : null}
      {trailing ? <span className="ms-2.5 text-[13px] text-muted-foreground">{trailing}</span> : null}
    </div>
  );
}
