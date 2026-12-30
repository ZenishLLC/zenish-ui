"use client";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { List, ListItem } from "@/components/ui/list-item";
import { RadioGroup } from "@/components/ui/radio-group";
import { Stepper } from "@/components/ui/stepper";
import { cn } from "@/lib/utils";
import { type ComponentProps, useState } from "react";

export type OnboardingFlowProps = Omit<
  ComponentProps<"section">,
  "heading" | "labels" | "options" | "action" | "success" | "onSubmit"
> & {
  heading?: string;
  labels?: [string, string, string];
  options?: string[];
  action?: string;
  success?: string;
  onSubmit?: (source: string, choice: string) => void | Promise<void>;
};
export function OnboardingFlow({
  heading = "Create your workspace",
  labels = ["Workspace", "Purpose", "Review"],
  options = ["Publish books", "Run a print shop", "Review artwork"],
  action = "Create workspace",
  success = "Workspace created.",
  onSubmit,
  className,
  ...rest
}: OnboardingFlowProps) {
  const [step, setStep] = useState(0);
  const [source, setSource] = useState("");
  const [choice, setChoice] = useState(options[0] ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <section
      data-slot="onboarding-flow"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <Stepper className="my-8" steps={labels.map((title) => ({ title }))} current={step} />
      {step === 3 ? (
        <Alert tone="success" title={success} />
      ) : (
        <form
          noValidate
          className="grid gap-6"
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            setError("");
            if (!source.trim()) {
              setError("Enter a workspace name.");
              return;
            }
            if (step === 1 && !choice) {
              setError("Select an option to continue.");
              return;
            }
            if (step === 2) {
              setBusy(true);
              try {
                await onSubmit?.(source, choice);
              } catch {
                setError("Couldn’t finish. Check your details and try again.");
                return;
              } finally {
                setBusy(false);
              }
            }
            setStep(step + 1);
          }}
        >
          {step === 0 ? (
            <Field label="Workspace name">
              <Input autoComplete="organization" value={source} onChange={(e) => setSource(e.target.value)} />
            </Field>
          ) : step === 1 ? (
            <RadioGroup
              aria-label={labels[1]}
              variant="cards"
              options={options.map((label) => ({ label, value: label }))}
              value={choice}
              onValueChange={setChoice}
            />
          ) : (
            <List>
              <ListItem title={labels[0]} description={source} />
              <ListItem title={labels[1]} description={choice} />
            </List>
          )}
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-3">
            {step > 0 && (
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => {
                  setStep(step - 1);
                  setError("");
                }}
              >
                Back
              </Button>
            )}
            <Button type="submit" loading={busy}>
              {step === 2 ? action : "Continue"}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
