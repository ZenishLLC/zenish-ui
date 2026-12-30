"use client";

import { type ComponentProps, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type ChecklistStep = {
  title: string;
  description?: string;
  group?: string;
  /** Rough time it takes. */
  minutes?: number;
  /** Button text. */
  cta?: string;
};

export type OnboardingChecklistProps = Omit<ComponentProps<"section">, "value" | "defaultValue"> & {
  heading?: string;
  description?: string;
  tasks?: (string | ChecklistStep)[];
  /** Titles of the finished steps. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (next: string[]) => void;
  /** Opens a step. It is ticked off when this resolves. Leave out to hide the buttons. */
  onStart?: (title: string) => void | Promise<void>;
};

const defaultSteps: ChecklistStep[] = [
  { title: "Add your company details", description: "They appear on every invoice you send.", group: "The basics", minutes: 2, cta: "Add details" },
  { title: "Connect your bank", description: "So payments have somewhere to go.", group: "The basics", minutes: 3, cta: "Connect bank" },
  { title: "Invite your team", description: "Bring in whoever sends or approves invoices.", group: "The basics", minutes: 2, cta: "Invite people" },
  { title: "Send a test invoice", description: "It goes to your own inbox, so you see what customers see.", group: "Before you go live", minutes: 1, cta: "Send a test" },
  { title: "Turn on two-factor sign-in", description: "Everyone who can move money will need it.", group: "Before you go live", minutes: 3, cta: "Turn on" },
];

export function OnboardingChecklist({
  heading = "Get ready to send your first invoice",
  description = "Do these in any order. You can leave and come back.",
  tasks = defaultSteps,
  value,
  defaultValue = [defaultSteps[0]!.title, defaultSteps[1]!.title],
  onValueChange,
  onStart,
  className,
  ...rest
}: OnboardingChecklistProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [hideDone, setHideDone] = useState(false);
  const [busy, setBusy] = useState("");
  const [failed, setFailed] = useState("");
  const [notice, setNotice] = useState("");
  const steps: ChecklistStep[] = tasks.map((task) => (typeof task === "string" ? { title: task } : task));
  const isDone = (step: ChecklistStep) => current.includes(step.title);
  const left = steps.filter((step) => !isDone(step));
  const minutes = left.reduce((sum, step) => sum + (step.minutes ?? 0), 0);
  const groups = [...new Set(steps.map((step) => step.group))];

  function mark(title: string, done: boolean) {
    change(done ? [...new Set([...current, title])] : current.filter((item) => item !== title));
    setNotice(done ? `${title} is done.` : `${title} is open again.`);
  }

  async function start(title: string) {
    if (busy) return;
    setBusy(title);
    setFailed("");
    try {
      await onStart?.(title);
      mark(title, true);
    } catch {
      setFailed(title);
    } finally {
      setBusy("");
    }
  }

  return (
    <section
      data-slot="onboarding-checklist"
      className={cn("mx-auto grid w-full max-w-5xl gap-x-14 gap-y-8 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10 lg:grid-cols-[17rem_minmax(0,1fr)]", className)}
      {...rest}
    >
      <p role="status" className="sr-only">{notice}</p>
      <header className="self-start lg:sticky lg:top-10">
        <h1 className="text-2xl/8 font-medium tracking-tight text-balance">{left.length ? heading : "You are all set"}</h1>
        <p className="mt-2 text-pretty text-muted-foreground">{left.length ? description : "Every step is done. You can open this list again at any time."}</p>
        <Progress
          className="mt-6"
          label={`${steps.length - left.length} of ${steps.length} done`}
          valueLabel={minutes ? `About ${minutes} min left` : " "}
          value={steps.length ? Math.round((1 - left.length / steps.length) * 100) : 100}
        />
        <div className="mt-5">
          <Checkbox checked={hideDone} onCheckedChange={setHideDone}>Hide finished steps</Checkbox>
        </div>
      </header>

      <div className="flex min-w-0 flex-col gap-8">
        {groups.map((group) => {
          const list = steps.filter((step) => step.group === group && !(hideDone && isDone(step)));
          if (!list.length) return null;
          return (
            <section key={group ?? "all"} aria-label={group}>
              {group ? <h2 className="mb-2.5 font-medium">{group}</h2> : null}
              <Card>
                <ul className="divide-y divide-border">
                  {list.map((step) => {
                    const done = isDone(step);
                    return (
                      <li key={step.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3.5 gap-y-3 px-(--pad) py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto_7.5rem] sm:items-center">
                        <span className="flex h-5 items-center self-start">
                          <Checkbox aria-label={`${step.title}, done`} checked={done} onCheckedChange={(next) => mark(step.title, next)} />
                        </span>
                        <div>
                          <p className={cn("font-medium transition-colors", done && "text-muted-foreground")}>{step.title}</p>
                          {step.description && !done ? <p className="mt-0.5 text-[13px] text-pretty text-muted-foreground">{step.description}</p> : null}
                          {failed === step.title ? <p role="alert" className="mt-1 text-[13px] text-destructive">That did not finish. Try again.</p> : null}
                        </div>
                        {done ? null : (
                          <>
                            <span className="text-[13px] text-muted-foreground tabular-nums max-sm:hidden">{step.minutes ? `${step.minutes} min` : null}</span>
                            {onStart ? (
                              <Button
                                size="sm"
                                variant={step === left[0] ? "primary" : "outline"}
                                loading={busy === step.title}
                                disabled={busy !== ""}
                                className="max-sm:col-start-2 max-sm:justify-self-start"
                                onClick={() => void start(step.title)}
                              >
                                {step.cta ?? "Start"}
                              </Button>
                            ) : null}
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </section>
          );
        })}
      </div>
    </section>
  );
}
