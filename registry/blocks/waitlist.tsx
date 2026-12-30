"use client";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { LayersIcon } from "lucide-react";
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
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-4xl grid items-center gap-10 md:grid-cols-2",
        className,
      )}
      {...rest}
    >
      <div className="rounded-3xl bg-tray">
        <svg
          aria-hidden
          viewBox="0 0 400 320"
          className="w-full text-foreground"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        >
          <circle cx="280" cy="94" r="49" fill="currentColor" />
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} d={`M0 ${125 + i * 5} Q82 ${30 + i * 9} 184 ${154 + i * 5} T400 ${136 + i * 6}`} />
          ))}
        </svg>
      </div>
      <div>
        <LayersIcon aria-hidden className="mb-7 size-8" />
        <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
        <p className="mt-3 max-w-lg text-pretty leading-6 text-muted-foreground">{description}</p>
        {complete ? (
          <div className="mt-7" role="status">
            <Alert tone="success" title={success} />
          </div>
        ) : (
          <form
            method="post"
            className="mt-7 grid gap-5"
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
            <Button type="submit" loading={busy} size="lg">
              {action}
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
