"use client";
import { type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { useAgentValue } from "@/hooks/use-agent-value";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
export type QuestionCardProps = Omit<ComponentProps<"div">, keyof QuestionCardData> & QuestionCardData;
type QuestionCardData = {
  question: string;
  choices: string[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  onAnswer: (choice: string) => void;
};
export function QuestionCard({
  question,
  choices,
  value,
  defaultValue = "",
  onValueChange,
  onAnswer,
  className,
  ...props
}: QuestionCardProps) {
  const [choice, set] = useAgentValue(value, defaultValue, onValueChange);
  return (
    <Card
      data-slot="question-card"
      className={cn(
        "w-full max-w-md min-w-0 p-(--pad) text-sm wrap-anywhere",
        className,
      )}
      {...props}
    >
      <h3 className="font-medium">{question}</h3>
      <RadioGroup
        aria-label={question}
        value={choice}
        onValueChange={(v) => set(String(v))}
        className="my-4 grid divide-y border-y"
      >
        {choices.map((c) => (
          <label key={c} className="flex items-center gap-3 py-3">
            <Radio.Root
              value={c}
              className="grid size-4 place-items-center rounded-full border border-foreground/30 data-checked:border-control"
            >
              <Radio.Indicator className="size-2.5 rounded-full bg-control" />
            </Radio.Root>
            {c}
          </label>
        ))}
      </RadioGroup>
      <Button className="self-end" disabled={!choices.includes(choice)} onClick={() => onAnswer(choice)}>
        Continue
      </Button>
    </Card>
  );
}
