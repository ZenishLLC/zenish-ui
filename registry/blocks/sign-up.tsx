"use client";

import { Building2Icon, CheckCircle2Icon, CheckIcon, FingerprintIcon, ShieldCheckIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordField } from "@/components/ui/password-field";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export type SignUpProps = Omit<
  ComponentProps<"section">,
  "heading" | "description" | "action" | "success" | "onSubmit"
> & {
  heading?: string;
  description?: string;
  brand?: string;
  action?: string;
  success?: string;
  signInHref?: string;
  onSubmit?: (data: FormData) => void | Promise<void>;
};

const included = [
  "14-day Scale trial with 5 team seats included",
  "Passkeys, SAML SSO and hardware key support",
  "No credit card needed to start",
];

export function SignUp({
  heading = "Create your account",
  description = "Start a Vesper Cloud workspace in under a minute.",
  brand = "Vesper Cloud",
  action = "Create account",
  success = "Your account is ready.",
  signInHref = "/sign-in",
  onSubmit,
  className,
  ...rest
}: SignUpProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [altBusy, setAltBusy] = useState<"passkey" | "sso" | null>(null);
  const [complete, setComplete] = useState<string | null>(null);

  return (
    <section
      data-slot="sign-up"
      className={cn(
        "flex min-h-dvh w-full items-center justify-center bg-tray/50 px-4 py-10 text-sm [overflow-wrap:anywhere] sm:px-6",
        className,
      )}
      {...rest}
    >
      <Card className="grid w-full max-w-4xl overflow-hidden md:grid-cols-[19rem_minmax(0,1fr)]">
        {/* Composed side overview */}
        <aside className="flex flex-col justify-between gap-6 border-b border-border bg-tray/70 p-6 md:border-e md:border-b-0 sm:p-7">
          <div>
            <div className="mb-5 flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
                <ShieldCheckIcon className="size-4" aria-hidden />
              </span>
              <span className="font-medium">{brand}</span>
            </div>
            <h2 className="text-base font-medium tracking-tight">Built for reliable software teams</h2>
            <p className="mt-1.5 text-xs/5 text-muted-foreground">
              Ship metered billing, webhooks and audit trails without assembling five separate tools.
            </p>
            <ul className="mt-5 flex flex-col gap-3 text-xs">
              {included.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-brand/12 text-brand">
                    <CheckIcon className="size-2.5" strokeWidth={2.5} aria-hidden />
                  </span>
                  <span className="text-foreground/85">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-border bg-card p-3.5 text-xs shadow-2xs">
            <p className="text-foreground/90">“We moved 40 production webhooks onto Vesper in a single afternoon.”</p>
            <p className="mt-2 text-muted-foreground">Priya Nair · Alder Systems</p>
          </div>
        </aside>

        {/* Registration form */}
        <div className="p-6 sm:p-8">
          <h1 className="text-xl font-medium tracking-tight text-balance">{heading}</h1>
          <p className="mt-1.5 text-[13px]/5.5 text-muted-foreground">{description}</p>

          {complete ? (
            <div className="mt-6 flex flex-col gap-4" role="status">
              <Alert tone="success" icon={<CheckCircle2Icon />} title={complete}>
                Check your inbox to confirm your email and open your new workspace.
              </Alert>
              <Button variant="outline" size="sm" className="self-start" onClick={() => setComplete(null)}>
                Register another address
              </Button>
            </div>
          ) : (
            <>
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  loading={altBusy === "passkey"}
                  disabled={busy || altBusy === "sso"}
                  onClick={() => {
                    setAltBusy("passkey");
                    setComplete("Passkey enrollment started.");
                    setAltBusy(null);
                  }}
                >
                  <FingerprintIcon /> Passkey
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  loading={altBusy === "sso"}
                  disabled={busy || altBusy === "passkey"}
                  onClick={() => {
                    setAltBusy("sso");
                    setComplete("Redirecting to organization SSO.");
                    setAltBusy(null);
                  }}
                >
                  <Building2Icon /> Work SSO
                </Button>
              </div>

              <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
                <Separator className="flex-1" />
                <span>or register with email</span>
                <Separator className="flex-1" />
              </div>

              <form
                method="post"
                className="grid gap-4"
                noValidate
                onSubmit={async (event) => {
                  event.preventDefault();
                  if (busy) return;
                  const data = new FormData(event.currentTarget);
                  const issues: Record<string, string> = {};
                  if (!String(data.get("name") ?? "").trim()) issues.name = "Enter your full name.";
                  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get("email") ?? "").trim()))
                    issues.email = "Enter a complete address, like ada@example.com.";
                  if (!(String(data.get("password") ?? "").length >= 10))
                    issues.password = "Use at least 10 characters.";
                  setErrors(issues);
                  if (Object.keys(issues).length) return;
                  setBusy(true);
                  try {
                    await onSubmit?.(data);
                    setComplete(success);
                  } catch {
                    setErrors({ form: "We could not create your account. Check your details and try again." });
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <Field label="Full name" error={errors.name}>
                  <Input name="name" required type="text" autoComplete="name" placeholder="Lea Ford" />
                </Field>
                <Field label="Email address" error={errors.email}>
                  <Input name="email" required type="email" autoComplete="email" placeholder="lea@company.example" />
                </Field>
                <Field label="Password" error={errors.password} description="Use at least 10 characters with mixed words or symbols.">
                  <PasswordField name="password" required autoComplete="new-password" meter minLength={10} />
                </Field>

                {errors.form ? (
                  <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    {errors.form}
                  </p>
                ) : null}

                <Button type="submit" loading={busy} size="lg" className="mt-1 w-full">
                  {action}
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  Already have an account?{" "}
                  <a href={signInHref} className="font-medium text-brand hover:underline">
                    Sign in
                  </a>
                </p>
              </form>
            </>
          )}
        </div>
      </Card>
    </section>
  );
}
