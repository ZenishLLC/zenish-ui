import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const blades = Array.from({ length: 8 }, (_, i) => i);

/** Eight fading blades. Inherits the text color and scales with `size-*`. */
export function Spinner({ className, label = "Loading", ...props }: ComponentProps<"svg"> & { label?: string }) {
  return (
    <svg
      data-slot="spinner"
      role="status"
      aria-label={label}
      viewBox="0 0 16 16"
      fill="none"
      className={cn("size-4 animate-spin [animation-duration:900ms] [animation-timing-function:steps(8)]", className)}
      {...props}
    >
      {blades.map((i) => (
        <rect
          key={i}
          x="7.1"
          y="1"
          width="1.8"
          height="4.2"
          rx="0.9"
          fill="currentColor"
          opacity={0.16 + i * 0.12}
          transform={`rotate(${i * 45} 8 8)`}
        />
      ))}
    </svg>
  );
}
