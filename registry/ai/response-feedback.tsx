"use client";
import { type ComponentProps } from "react";
import { ThumbsUpIcon, ThumbsDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
type Vote = "helpful" | "unhelpful" | null;
export type ResponseFeedbackProps = Omit<ComponentProps<"div">, keyof ResponseFeedbackData> & ResponseFeedbackData;
type ResponseFeedbackData = { value?: Vote; defaultValue?: Vote; onValueChange?: (v: Vote) => void };
export function ResponseFeedback({
  value,
  defaultValue = null,
  onValueChange,
  className,
  ...props
}: ResponseFeedbackProps) {
  const [vote, set] = useAgentValue(value, defaultValue, onValueChange);
  return (
    <div data-slot="response-feedback" className={cn("inline-flex gap-0.5", className)} {...props}>
      {(["helpful", "unhelpful"] as const).map((v) => (
        <Button
          key={v}
          variant={vote === v ? "secondary" : "ghost"}
          size="icon"
          aria-label={v === "helpful" ? "Helpful" : "Unhelpful"}
          aria-pressed={vote === v}
          onClick={() => set(vote === v ? null : v)}
        >
          {v === "helpful" ? <ThumbsUpIcon /> : <ThumbsDownIcon />}
        </Button>
      ))}
    </div>
  );
}
