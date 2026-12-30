"use client";

import { ArrowLeftIcon, CheckCircle2Icon, KeyRoundIcon, MailIcon, RefreshCwIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type ForgotPasswordProps = Omit<
  ComponentProps<"section">,
  "heading" | "description" | "action" | "success" | "onSubmit" | "signInHref"
> & {
  heading?: string;
  description?: string;
  brand?: string;
  action?: string;
  success?: string;
  onSubmit?: (data: FormData) => void | Promise<void>;
  signInHref?: string;
};

export function ForgotPassword({
  heading = "Reset your password",
  description = "Enter the email associated with your Linden Cloud account and we will send a single-use reset link.",
  brand = "Linden Cloud",
  action = "Send reset link",
  success = "If an account exists for that address, a reset link is on its way.",
  onSubmit,
  signInHref = "/sign-in",
  className,
  ...rest
}: ForgotPasswordProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const [resent, setResent] = useState(false);

  return (
    <section
      data-slot="forgot-password"
      className={cn(
        "flex min-h-dvh w-full items-center justify-center bg-tray/55 px-4 py-10 text-sm [overflow-wrap:anywhere] sm:px-6",
        className,
      )}
      {...rest}
    >
      <div className="w-full max-w-[26rem]">
        <Card className="p-6 sm:p-7">
          <span className="mb-5 grid size-11 place-items-center rounded-2xl border border-border bg-tray text-foreground">
            {complete ? <MailIcon className="size-5 text-brand" aria-hidden /> : <KeyRoundIcon className="size-5" aria-hidden />}
          </span>

          <h1 className="text-xl font-medium tracking-tight text-balance">
            {complete ? "Check your inbox" : heading}
          </h1>
          <p className="mt-1.5 text-[13px]/5.5 text-muted-foreground">
            {complete ? (
              <>
                {success} Sent to <span className="font-medium text-foreground">{submittedEmail}</span>.
              </>
            ) : (
              description
            )}
          </p>

          {complete ? (
            <div className="mt-6 flex flex-col gap-4" role="status">
              <Alert tone="success" icon={<CheckCircle2Icon />} title="Reset instructions requested">
                Links expire after 30 minutes for security. Check your spam folder if nothing arrives within two minutes.
              </Alert>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={resent}
                  onClick={() => setResent(true)}
                >
                  <RefreshCwIcon /> {resent ? "Link resent" : "Resend link"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setComplete(false);
                    setResent(false);
                  }}
                >
                  Try another email
                </Button>
              </div>
            </div>
          ) : (
            <form
              method="post"
              className="mt-6 grid gap-4"
              noValidate
              onSubmit={async (event) => {
                event.preventDefault();
                if (busy) return;
                const data = new FormData(event.currentTarget);
                const email = String(data.get("email") ?? "").trim();
                const issues: Record<string, string> = {};
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
                  issues.email = "Enter a complete address, like ada@example.com.";
                setErrors(issues);
                if (Object.keys(issues).length) return;
                setBusy(true);
                try {
                  await onSubmit?.(data);
                  setSubmittedEmail(email);
                  setComplete(true);
                } catch {
                  setErrors({ form: "We could not send a reset email right now. Please try again." });
                } finally {
                  setBusy(false);
                }
              }}
            >
              <Field label="Email address" error={errors.email}>
                <Input name="email" required type="email" autoComplete="email" placeholder="maya@lindencloud.example" />
              </Field>
              {errors.form ? (
                <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {errors.form}
                </p>
              ) : null}
              <Button type="submit" loading={busy} size="lg" className="w-full">
                {action}
              </Button>
            </form>
          )}
        </Card>

        <div className="mt-5 flex items-center justify-between px-1 text-xs text-muted-foreground">
          <a className="inline-flex items-center gap-1.5 font-medium text-brand hover:underline" href={signInHref}>
            <ArrowLeftIcon className="size-3.5 rtl:-scale-x-100" aria-hidden />
            Return to sign in
          </a>
          <span>{brand}</span>
        </div>
      </div>
    </section>
  );
}
