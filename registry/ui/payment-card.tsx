"use client";

import { motion, useReducedMotion } from "motion/react";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type PaymentCardProps = {
  number?: string;
  name?: string;
  expiry?: string;
  code?: string;
  /** Shows the back, for example while the security code has focus. */
  flipped?: boolean;
  bank?: string;
  className?: string;
};

const face = "absolute inset-0 overflow-hidden rounded-3xl bg-[linear-gradient(140deg,oklch(0.36_0.035_264),oklch(0.2_0.02_264)_60%,oklch(0.26_0.05_258))] text-white shadow-xl backface-hidden";

/** Mirrors a card form as people type and turns over for the security code. */
export function PaymentCard({ number = "", name = "", expiry = "", code = "", flipped = false, bank = "Northwind", className }: PaymentCardProps) {
  const reduce = useReducedMotion();
  const digits = number.replace(/\D/g, "").slice(0, 16).padEnd(16, "•");
  const filled = number.replace(/\D/g, "").length;
  return (
    <div data-slot="payment-card" role="img" aria-label={`Card preview, ${filled >= 4 ? `ending in ${digits.slice(Math.max(0, filled - 4), filled)}` : "no number yet"}`} className={cn("aspect-[1.586] w-full max-w-80 [perspective:1100px]", className)}>
      <motion.div className="relative size-full transform-3d" initial={false} animate={{ rotateY: flipped ? 180 : 0 }} transition={reduce ? instant : motionPresets.settle}>
        <div className={cn(face, "flex flex-col justify-between p-5")}>
          <svg viewBox="0 0 320 200" preserveAspectRatio="none" className="absolute inset-0 size-full stroke-white/8" fill="none" aria-hidden>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <path key={i} d={`M-10 ${120 + i * 16}C80 ${60 + i * 18} 190 ${190 + i * 8} 330 ${70 + i * 20}`} />
            ))}
          </svg>
          <div className="relative flex items-start justify-between">
            <svg viewBox="0 0 40 30" className="w-10" aria-hidden>
              <rect width="40" height="30" rx="6" fill="oklch(0.84 0.07 85)" />
              <path d="M0 10h13v10H0M40 10H27v10h13M13 0v30M27 0v30" fill="none" stroke="oklch(0.62 0.07 80)" />
            </svg>
            <span className="font-medium">{bank}</span>
          </div>
          <div className="relative">
            <p className="flex justify-between font-mono text-[clamp(0.9rem,5vw,1.2rem)]">
              {[0, 4, 8, 12].map((start) => (
                <span key={start} className="flex">
                  {digits.slice(start, start + 4).split("").map((digit, i) => (
                    <span key={`${i}${digit}`} className="inline-block transition-[opacity,translate] duration-200 starting:translate-y-1.5 starting:opacity-0">{digit}</span>
                  ))}
                </span>
              ))}
            </p>
            <div className="mt-3 flex justify-between text-xs text-white/85">
              <span className="truncate">{name || "Name on card"}</span>
              <span className="tabular-nums">{expiry || "MM/YY"}</span>
            </div>
          </div>
        </div>
        <div className={cn(face, "[transform:rotateY(180deg)]")}>
          <div className="mt-6 h-10 bg-black/75" />
          <div className="mx-5 mt-5 flex h-9 items-center justify-end rounded-md bg-white/90 px-3 font-mono text-sm text-black">{code.padEnd(3, "•")}</div>
          <p className="mx-5 mt-3 text-xs text-white/75">Security code</p>
        </div>
      </motion.div>
    </div>
  );
}
