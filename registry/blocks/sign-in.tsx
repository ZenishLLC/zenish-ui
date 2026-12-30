"use client";

import { Building2Icon, CheckCircle2Icon, CompassIcon, FingerprintIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordField } from "@/components/ui/password-field";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export type SignInProps = Omit<
  ComponentProps<"section">,
  "heading" | "description" | "action" | "success" | "onSubmit" | "resetHref"
> & {
  heading?: string;
  description?: string;
  brand?: string;
  action?: string;
  success?: string;
  onSubmit?: (data: FormData) => void | Promise<void>;
  onPasskey?: () => void | Promise<void>;
  onSso?: () => void | Promise<void>;
  resetHref?: string;
  signUpHref?: string;
  /** Strips outer centering canvas when embedded inside a split layout. */
  embedded?: boolean;
};

export function SignIn({
  heading = "Sign in to Northwind",
  description = "Access your analytics workspaces, alerts and team reports.",
  brand = "Northwind Cloud",
  action = "Sign in",
  success = "You are signed in.",
  onSubmit,
  onPasskey,
  onSso,
  resetHref = "/forgot-password",
  signUpHref = "/sign-up",
  embedded = false,
  className,
  ...rest
}: SignInProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [altBusy, setAltBusy] = useState<"passkey" | "sso" | null>(null);
  const [remember, setRemember] = useState(true);
  const [complete, setComplete] = useState<string | null>(null);

  async function handleAlt(kind: "passkey" | "sso") {
    if (busy || altBusy) return;
    setErrors({});
    setAltBusy(kind);
    try {
      if (kind === "passkey") await onPasskey?.();
      else await onSso?.();
      setComplete(kind === "passkey" ? "Signed in with your passkey." : "Single sign-on verified.");
    } catch {
      setErrors({ form: kind === "passkey" ? "Passkey verification was cancelled. Try again or use your password." : "Could not reach your SSO provider." });
    } finally {
      setAltBusy(null);
    }
  }

  const formCard = (
    <div className={cn("mx-auto w-full max-w-[26rem]", !embedded && "relative z-10")}>
      <div className="mb-5 flex items-center gap-2.5">
        <span className="grid size-9 place-items-center rounded-xl border border-border bg-card text-foreground shadow-xs">
          <CompassIcon className="size-4.5" aria-hidden />
        </span>
        <span className="text-sm font-medium">{brand}</span>
      </div>

      <Card className={cn("p-6 sm:p-7", embedded && "border-0 bg-transparent p-0 shadow-none sm:p-0")}>
        <h1 className="text-xl font-medium tracking-tight text-balance">{heading}</h1>
        <p className="mt-1.5 text-[13px]/5.5 text-muted-foreground">{description}</p>

        {complete ? (
          <div className="mt-6 flex flex-col gap-4" role="status">
            <Alert tone="success" icon={<CheckCircle2Icon />} title={complete}>
              Redirecting you to your default workspace.
            </Alert>
            <Button variant="outline" size="sm" onClick={() => setComplete(null)}>
              Use a different account
            </Button>
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-2 gap-2.5">
              <Button
                type="button"
                variant="outline"
                loading={altBusy === "passkey"}
                disabled={busy || altBusy === "sso"}
                onClick={() => void handleAlt("passkey")}
              >
                <FingerprintIcon /> Passkey
              </Button>
              <Button
                type="button"
                variant="outline"
                loading={altBusy === "sso"}
                disabled={busy || altBusy === "passkey"}
                onClick={() => void handleAlt("sso")}
              >
                <Building2Icon /> Single sign-on
              </Button>
            </div>

            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
              <Separator className="flex-1" />
              <span>or with email</span>
              <Separator className="flex-1" />
            </div>

            <form
              method="post"
              className="grid gap-4"
              noValidate
              onSubmit={async (event) => {
                event.preventDefault();
                if (busy || altBusy) return;
                const data = new FormData(event.currentTarget);
                const issues: Record<string, string> = {};
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get("email") ?? "").trim()))
                  issues.email = "Enter a complete address, like ada@example.com.";
                if (!String(data.get("password") ?? "").trim()) issues.password = "Enter your password.";
                setErrors(issues);
                if (Object.keys(issues).length) return;
                setBusy(true);
                try {
                  await onSubmit?.(data);
                  setComplete(success);
                } catch {
                  setErrors({ form: "Email or password did not match. Check your details and try again." });
                } finally {
                  setBusy(false);
                }
              }}
            >
              <Field label="Email address" error={errors.email}>
                <Input name="email" required type="email" autoComplete="email" placeholder="name@company.example" />
              </Field>
              <Field label="Password" error={errors.password}>
                <PasswordField name="password" required autoComplete="current-password" />
              </Field>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <Checkbox checked={remember} onCheckedChange={setRemember}>
                  Keep me signed in for 30 days
                </Checkbox>
                <a href={resetHref} className="font-medium text-brand hover:underline">
                  Forgot password?
                </a>
              </div>

              {errors.form ? (
                <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {errors.form}
                </p>
              ) : null}

              <Button type="submit" loading={busy} size="lg" className="mt-1 w-full">
                {action}
              </Button>
            </form>
          </>
        )}
      </Card>

      {!complete ? (
        <p className="mt-5 text-center text-xs text-muted-foreground">
          New to {brand}?{" "}
          <a href={signUpHref} className="font-medium text-brand hover:underline">
            Create an account
          </a>
        </p>
      ) : null}
    </div>
  );

  if (embedded) {
    return (
      <section data-slot="sign-in" className={cn("w-full text-sm [overflow-wrap:anywhere]", className)} {...rest}>
        {formCard}
      </section>
    );
  }

  return (
    <section
      data-slot="sign-in"
      className={cn(
        "relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-tray/55 px-4 py-10 text-sm [overflow-wrap:anywhere] sm:px-6",
        className,
      )}
      {...rest}
    >
      {/* Subtle architectural grid backdrop */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full text-foreground/[0.045]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="signin-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#signin-grid)" />
      </svg>
      {formCard}
    </section>
  );
}
