"use client";

import { ArrowLeftIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type ForgotPasswordProps = Omit<ComponentProps<"section">, "onSubmit"> & {
  heading?: string;
  description?: string;
  brand?: string;
  action?: string;
  success?: string;
  /** Sends the link. Also called by "Send it again". */
  onSubmit?: (data: FormData) => void | Promise<void>;
  signInHref?: string;
};

export function ForgotPassword({
  heading = "Reset your password",
  description = "Enter the email you sign in with. We will send you a link to choose a new password.",
  brand = "Linden",
  action = "Send reset link",
  success = "Check your inbox",
  onSubmit,
  signInHref = "/sign-in",
  className,
  ...rest
}: ForgotPasswordProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(0);

  async function send() {
    if (busy) return;
    setProblem("");
    setBusy(true);
    try {
      const data = new FormData();
      data.set("email", email.trim());
      await onSubmit?.(data);
      setSent((count) => count + 1);
    } catch {
      setProblem("We could not send the email. Try again in a minute.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section data-slot="forgot-password" className={cn("grid min-h-dvh w-full place-items-center px-5 py-12 text-sm [overflow-wrap:anywhere]", className)} {...rest}>
      <div className="w-full max-w-88">
        <div className="flex items-center gap-2.5">
          <Avatar name={brand} size="sm" shape="square" />
          <span className="font-medium">{brand}</span>
        </div>
        <h1 className="mt-8 text-2xl font-medium tracking-tight text-balance">{sent ? success : heading}</h1>

        {sent ? (
          <div role="status">
            <p className="mt-1.5 text-pretty text-muted-foreground">
              If <span className="font-medium text-foreground">{email.trim()}</span> has an account, a link is on its way. It works for 30 minutes.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button variant="outline" loading={busy} disabled={sent > 1} onClick={() => void send()}>
                {sent > 1 ? "Sent again" : "Send it again"}
              </Button>
              <Button variant="ghost" disabled={busy} onClick={() => setSent(0)}>
                Use another email
              </Button>
            </div>
          </div>
        ) : (
          <>
            <p className="mt-1.5 text-pretty text-muted-foreground">{description}</p>
            <form
              method="post"
              className="mt-7 grid gap-5"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Enter a complete address, like ada@example.com.");
                void send();
              }}
            >
              <Field label="Email address" error={error}>
                <Input
                  name="email"
                  inputSize="lg"
                  required
                  type="email"
                  autoComplete="email"
                  placeholder="maya@company.example"
                  value={email}
                  onValueChange={(next) => {
                    setEmail(next);
                    setError("");
                  }}
                />
              </Field>
              <Button type="submit" size="lg" loading={busy}>
                {action}
              </Button>
            </form>
          </>
        )}
        {problem ? <p role="alert" className="mt-3 text-[13px] text-destructive">{problem}</p> : null}
        <a href={signInHref} className="mt-8 inline-flex items-center gap-1.5 text-[13px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          <ArrowLeftIcon className="size-3.5 rtl:-scale-x-100" aria-hidden /> Back to sign in
        </a>
      </div>
    </section>
  );
}
