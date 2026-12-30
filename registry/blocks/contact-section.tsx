"use client";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { type ComponentProps, useState } from "react";

export type ContactSectionProps = Omit<
  ComponentProps<"section">,
  "heading" | "description" | "action" | "success" | "onSubmit"
> & {
  heading?: string;
  description?: string;
  action?: string;
  success?: string;
  onSubmit?: (data: FormData) => void | Promise<void>;
  /** Other ways to reach you. */
  details?: { label: string; value: string }[];
};
export function ContactSection({
  heading = "Talk to a printer",
  description = "Share a trim size, a rough page count and when you need the books.",
  action = "Send inquiry",
  success = "Your inquiry is ready for review.",
  onSubmit,
  details = [
    { label: "Write", value: "hello@eastpier.example" },
    { label: "Visit", value: "Pier 4, weekdays from 9 until 5" },
    { label: "Reply", value: "Within one working day" },
  ],
  className,
  ...rest
}: ContactSectionProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  return (
    <section
      data-slot="contact-section"
      className={cn(
        "mx-auto grid w-full max-w-6xl gap-x-16 gap-y-10 px-4 py-20 [overflow-wrap:anywhere] sm:px-6 sm:py-28 md:grid-cols-2",
        className,
      )}
      {...rest}
    >
      <div>
        <h2 className="text-3xl/[1.1] font-medium tracking-[-0.03em] text-balance sm:text-4xl/[1.08]">{heading}</h2>
        <p className="mt-3 max-w-sm text-base/7 text-pretty text-muted-foreground">{description}</p>
        <dl className="mt-10 grid max-w-sm gap-4">
          {details.map((detail) => (
            <div key={detail.label} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 border-t border-border pt-4">
              <dt className="text-muted-foreground">{detail.label}</dt>
              <dd>{detail.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      {complete ? (
        <div role="status">
          <Alert tone="success" title={success} />
        </div>
      ) : (
        <form
          method="post"
          className="grid gap-5"
          noValidate
          onSubmit={async (event) => {
            event.preventDefault();
            if (busy) return;
            const data = new FormData(event.currentTarget);
            const issues: Record<string, string> = {};
            if (!String(data.get("name") ?? "").trim()) issues.name = "Enter your full name.";
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get("email") ?? "")))
              issues.email = "Enter a complete address, like ada@example.com.";
            if (!String(data.get("message") ?? "").trim()) issues.message = "Enter your project brief.";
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
          <Field label="Full name" error={errors.name}>
            <Input name="name" required type="text" autoComplete="name" />
          </Field>
          <Field label="Email address" error={errors.email}>
            <Input name="email" required type="email" autoComplete="email" />
          </Field>
          <Field label="Project brief" error={errors.message}>
            <Textarea name="message" required rows={4} />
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
