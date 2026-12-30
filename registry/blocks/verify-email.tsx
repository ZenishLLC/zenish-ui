"use client";

import { type ComponentProps, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { OtpInput } from "@/components/ui/otp-input";
import { cn } from "@/lib/utils";

export type VerifyEmailProps = Omit<ComponentProps<"section">, "onSubmit"> & {
  heading?: string;
  description?: string;
  brand?: string;
  email?: string;
  action?: string;
  success?: string;
  onSubmit?: (data: FormData) => void | Promise<void>;
  /** Sends a new code. Also used when the address changes. Leave out to hide both. */
  onResend?: (email: string) => void | Promise<void>;
};

const link = "font-medium text-foreground underline decoration-foreground/25 underline-offset-4 outline-none hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50";

export function VerifyEmail({
  heading = "Enter your code",
  description = "We sent six digits to",
  brand = "Alder",
  email = "hannah@alder.example",
  action = "Verify email",
  success = "Your email is confirmed",
  onSubmit,
  onResend,
  className,
  ...rest
}: VerifyEmailProps) {
  const [target, setTarget] = useState(email);
  const [draft, setDraft] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<"verify" | "send" | null>(null);
  const [resent, setResent] = useState(false);
  const [complete, setComplete] = useState(false);

  async function run(kind: "verify" | "send", work: () => void | Promise<void>, done: () => void, problem: string) {
    if (busy) return;
    setErrors({});
    setBusy(kind);
    try {
      await work();
      done();
    } catch {
      setErrors({ form: problem });
    } finally {
      setBusy(null);
    }
  }

  function send(address: string) {
    setResent(false);
    void run(
      "send",
      () => onResend?.(address),
      () => {
        setTarget(address);
        setDraft(null);
        setResent(true);
      },
      "We could not send a new code. Try again in a minute.",
    );
  }

  return (
    <section data-slot="verify-email" className={cn("grid min-h-dvh w-full place-items-center px-5 py-12 text-sm [overflow-wrap:anywhere]", className)} {...rest}>
      <div className="w-full max-w-88">
        <div className="flex items-center gap-2.5">
          <Avatar name={brand} size="sm" shape="square" />
          <span className="font-medium">{brand}</span>
        </div>
        <h1 className="mt-8 text-2xl font-medium tracking-tight text-balance">{complete ? success : draft === null ? heading : "Change your email"}</h1>

        {complete ? (
          <p role="status" className="mt-1.5 text-muted-foreground">
            You can now sign in with {target}.
          </p>
        ) : draft !== null ? (
          <form
            method="post"
            noValidate
            className="mt-7 grid gap-5"
            onSubmit={(event) => {
              event.preventDefault();
              if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.trim())) return setErrors({ email: "Enter a complete address, like ada@example.com." });
              send(draft.trim());
            }}
          >
            <Field label="New email address" error={errors.email}>
              <Input autoFocus inputSize="lg" type="email" autoComplete="email" value={draft} onValueChange={setDraft} />
            </Field>
            <div className="flex gap-2">
              <Button type="submit" loading={busy === "send"}>Send a new code</Button>
              <Button variant="ghost" disabled={busy !== null} onClick={() => setDraft(null)}>Cancel</Button>
            </div>
          </form>
        ) : (
          <>
            <p className="mt-1.5 text-muted-foreground">
              {description} <span className="font-medium text-foreground">{target}</span>
            </p>
            <form
              method="post"
              className="mt-7 grid gap-5"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                if (!/^\d{6}$/.test(String(data.get("code") ?? ""))) return setErrors({ code: "Enter all six digits." });
                void run("verify", () => onSubmit?.(data), () => setComplete(true), "That code is wrong or has expired. Check it, or ask for a new one.");
              }}
            >
              <Field label={<span className="sr-only">Email code</span>} error={errors.code} className="gap-0 [&_[data-slot=otp-input]+*]:mt-2">
                <OtpInput name="code" required aria-label="Email code" className="gap-2 [&_input]:h-14 [&_input]:w-0 [&_input]:flex-1 [&_input]:rounded-xl [&_input]:text-2xl" />
              </Field>
              <Button type="submit" size="lg" loading={busy === "verify"} disabled={busy !== null}>
                {action}
              </Button>
            </form>
            {onResend ? (
              <p className="mt-8 text-[13px] text-muted-foreground">
                <span role="status">{resent ? "New code sent." : "No email yet?"}</span>{" "}
                <button type="button" className={link} disabled={busy !== null} onClick={() => send(target)}>
                  Send a new code
                </button>{" "}
                or{" "}
                <button type="button" className={link} disabled={busy !== null} onClick={() => setDraft(target)}>
                  change the address
                </button>
              </p>
            ) : null}
          </>
        )}
        {errors.form ? <p role="alert" className="mt-3 text-[13px] text-destructive">{errors.form}</p> : null}
      </div>
    </section>
  );
}
