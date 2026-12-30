"use client";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { type ComponentProps, useState } from "react";

export type WaitlistProps = Omit<
  ComponentProps<"section">,
  "heading" | "description" | "action" | "success" | "onSubmit"
> & {
  heading?: string;
  description?: string;
  action?: string;
  success?: string;
  onSubmit?: (data: FormData) => void | Promise<void>;
};
const papers = ["oklch(0.93 0.02 85)", "oklch(0.86 0.05 80)", "oklch(0.74 0.09 45)", "oklch(0.6 0.08 25)", "oklch(0.52 0.06 160)", "oklch(0.42 0.06 235)", "oklch(0.98 0.004 90)"];

export function Waitlist({
  heading = "Reserve early access",
  description = "Join the next group of studios testing Fold’s paper stock library.",
  action = "Join the waitlist",
  success = "You’re on the list.",
  onSubmit,
  className,
  ...rest
}: WaitlistProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  return (
    <section
      data-slot="waitlist"
      className={cn(
        "mx-auto grid w-full max-w-6xl items-center gap-x-16 gap-y-10 px-4 py-20 [overflow-wrap:anywhere] sm:px-6 sm:py-28 md:grid-cols-2",
        className,
      )}
      {...rest}
    >
      <svg aria-hidden viewBox="0 0 440 400" className="w-full rounded-3xl bg-tray ring-1 ring-border/60 ring-inset">
        {/* A fan of paper samples. */}
        {papers.map((paper, i) => (
          <g key={paper} transform={`rotate(${-39 + i * 13} 220 470)`}>
            <rect x="164" y="104" width="112" height="380" rx="3" fill={paper} stroke="black" strokeOpacity="0.09" />
            <circle cx="220" cy="124" r="4.5" fill="black" fillOpacity="0.16" />
          </g>
        ))}
      </svg>
      <div>
        <h2 className="text-3xl/[1.1] font-medium tracking-[-0.03em] text-balance sm:text-4xl/[1.08]">{heading}</h2>
        <p className="mt-3 max-w-md text-base/7 text-pretty text-muted-foreground">{description}</p>
        {complete ? (
          <div className="mt-7" role="status">
            <Alert tone="success" title={success} />
          </div>
        ) : (
          <form
            method="post"
            className="mt-8 grid max-w-md gap-4"
            noValidate
            onSubmit={async (event) => {
              event.preventDefault();
              if (busy) return;
              const data = new FormData(event.currentTarget);
              const issues: Record<string, string> = {};
              if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get("email") ?? "")))
                issues.email = "Enter a complete address, like ada@example.com.";
              setErrors(issues);
              if (Object.keys(issues).length) return;
              setBusy(true);
              try {
                await onSubmit?.(data);
                setComplete(true);
              } catch {
                setErrors({ form: "We couldn’t finish. Check your details and try again." });
              } finally {
                setBusy(false);
              }
            }}
          >
            <Field label="Email address" error={errors.email}>
              <Input name="email" required type="email" autoComplete="email" />
            </Field>
            {errors.form && (
              <p role="alert" className="text-destructive">
                {errors.form}
              </p>
            )}
            <Button type="submit" loading={busy} size="lg" className="justify-self-start">
              {action}
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
