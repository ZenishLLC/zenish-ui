"use client";

import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useState } from "react";
import { Input, type InputProps } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const levels = [
  { label: "Too short", tone: "bg-destructive" },
  { label: "Weak", tone: "bg-destructive" },
  { label: "Fair", tone: "bg-warning" },
  { label: "Good", tone: "bg-success" },
  { label: "Strong", tone: "bg-success" },
];

/** Length counts most. Replace this with your own server-side check for real rules. */
export function passwordScore(password: string) {
  if (password.length < 8) return 0;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^\w\s]|\s/].filter((kind) => kind.test(password)).length;
  return Math.min(4, (password.length >= 16 ? 3 : password.length >= 12 ? 2 : 1) + (kinds > 2 ? 1 : 0));
}

export type PasswordFieldProps = Omit<InputProps, "value" | "defaultValue" | "onValueChange" | "type"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Shows a strength meter. Use it when choosing a password, not when signing in. */
  meter?: boolean;
};

export function PasswordField({ className, value: controlled, defaultValue = "", onValueChange, meter = false, ...props }: PasswordFieldProps) {
  const [inner, setInner] = useState(defaultValue);
  const [shown, setShown] = useState(false);
  const value = controlled ?? inner;
  const score = passwordScore(value);
  const level = levels[score]!;
  return (
    <div data-slot="password-field" className={cn("w-full", className)}>
      <div className="relative">
        <Input
          type={shown ? "text" : "password"}
          autoComplete={meter ? "new-password" : "current-password"}
          autoCapitalize="none"
          spellCheck={false}
          value={value}
          onValueChange={(next) => {
            setInner(next);
            onValueChange?.(next);
          }}
          className="pe-9"
          {...props}
        />
        <button
          type="button"
          aria-pressed={shown}
          aria-label="Show password"
          onClick={() => setShown(!shown)}
          className="absolute inset-y-0 end-0 grid w-8 cursor-default place-items-center rounded-lg text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&_svg]:size-4"
        >
          {shown ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
      {meter ? (
        <div className="mt-2 flex items-center gap-3" aria-live="polite">
          <span className="flex flex-1 gap-1" aria-hidden>
            {[1, 2, 3, 4].map((bar) => (
              <span key={bar} className="h-1 flex-1 overflow-hidden rounded-full bg-foreground/10">
                <span className={cn("block h-full origin-left rounded-full transition-[scale,background-color] duration-300 ease-out rtl:origin-right", level.tone, value && bar <= Math.max(1, score) ? "scale-x-100" : "scale-x-0")} />
              </span>
            ))}
          </span>
          <span className="w-16 text-end text-xs text-muted-foreground">{value ? level.label : "8 or more"}</span>
        </div>
      ) : null}
    </div>
  );
}
