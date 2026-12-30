"use client";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { type ComponentProps, useState } from "react";

export type NewsletterSignupProps = Omit<
  ComponentProps<"section">,
  "heading" | "description" | "action" | "success" | "onSubmit"
> & {
  heading?: string;
  description?: string;
  action?: string;
  success?: string;
  onSubmit?: (data: FormData) => void | Promise<void>;
};
export function NewsletterSignup({
  heading = "The Friday proof",
  description = "Get one practical print tip and a look inside a working bindery each Friday.",
  action = "Subscribe",
  success = "You’re on the Friday list.",
  onSubmit,
  className,
  ...rest
}: NewsletterSignupProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  return (
    <section
      data-slot="newsletter-signup"
      className={cn(
        "mx-auto grid w-full max-w-6xl items-end gap-x-16 gap-y-8 px-4 py-20 [overflow-wrap:anywhere] sm:px-6 sm:py-28 md:grid-cols-2",
        className,
      )}
      {...rest}
    >
      <div>
        <h2 className="text-3xl/[1.1] font-medium tracking-[-0.03em] text-balance sm:text-4xl/[1.08]">{heading}</h2>
        <p className="mt-3 max-w-md text-base/7 text-pretty text-muted-foreground">{description}</p>
      </div>
      {complete ? (
        <div role="status">
          <Alert tone="success" title={success} />
        </div>
      ) : (
        <form
          method="post"
          className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end [&>[role=alert]]:col-span-full"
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
            <Input name="email" inputSize="lg" required type="email" autoComplete="email" placeholder="you@example.com" />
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
    </section>
  );
}
