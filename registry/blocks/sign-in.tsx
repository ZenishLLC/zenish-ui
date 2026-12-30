"use client";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordField } from "@/components/ui/password-field";
import { cn } from "@/lib/utils";
import { LayersIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";

export type SignInProps = Omit<
  ComponentProps<"section">,
  "heading" | "description" | "action" | "success" | "onSubmit" | "resetHref"
> & {
  heading?: string;
  description?: string;
  action?: string;
  success?: string;
  onSubmit?: (data: FormData) => void | Promise<void>;
  resetHref?: string;
};
export function SignIn({
  heading = "Sign in to Fold",
  description = "Open your print workspace.",
  action = "Sign in",
  success = "You’re signed in.",
  onSubmit,
  resetHref = "/forgot-password",
  className,
  ...rest
}: SignInProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  return (
    <section
      data-slot="sign-in"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-md",
        className,
      )}
      {...rest}
    >
      <LayersIcon aria-hidden className="mb-7 size-8" />
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <p className="mt-3 max-w-lg text-pretty leading-6 text-muted-foreground">{description}</p>
      {complete ? (
        <div className="mt-7" role="status">
          <Alert tone="success" title={success} />
        </div>
      ) : (
        <form
          className="mt-7 grid gap-5"
          noValidate
          onSubmit={async (event) => {
            event.preventDefault();
            if (busy) return;
            const data = new FormData(event.currentTarget);
            const issues: Record<string, string> = {};
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get("email") ?? "")))
              issues.email = "Enter a complete address, like ada@example.com.";
            if (!String(data.get("password") ?? "").trim()) issues.password = "Enter your password.";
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
          <Field label="Password" error={errors.password}>
            <PasswordField name="password" required autoComplete="current-password" />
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
      {!complete && (
        <a href={resetHref} className="mt-5 inline-block text-brand hover:underline">
          Forgot your password?
        </a>
      )}
    </section>
  );
}
