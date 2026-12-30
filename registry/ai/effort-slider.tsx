"use client";
import { type ComponentProps } from "react";
import { useAgentValue } from "@/hooks/use-agent-value";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Slider } from "@base-ui/react/slider";
export type EffortSliderProps = Omit<ComponentProps<"div">, keyof EffortSliderData> & EffortSliderData;
type EffortSliderData = {
  levels: { label: string; description: string }[];
  value?: number;
  defaultValue?: number;
  onValueChange?: (index: number) => void;
};
export function EffortSlider({
  levels,
  value,
  defaultValue = 0,
  onValueChange,
  className,
  ...props
}: EffortSliderProps) {
  const [index, set] = useAgentValue(value, defaultValue, onValueChange);
  return (
    <Card data-slot="effort-slider" className={cn("w-full max-w-md p-(--pad) text-sm", className)} {...props}>
      <div className="flex items-center justify-between gap-2 font-medium">
        <span className="text-muted-foreground">
          Reasoning effort
        </span>
        <span className="text-foreground">{levels[index]?.label}</span>
      </div>
      <Slider.Root
        min={0}
        max={Math.max(1, levels.length - 1)}
        disabled={levels.length < 2}
        value={index}
        onValueChange={(v) => set(Number(v))}
      >
        <Slider.Control className="flex h-12 touch-none items-center">
          <Slider.Track className="relative h-1.5 w-full rounded-full bg-foreground/10">
            <Slider.Indicator className="h-full rounded-full bg-control" />
            <Slider.Thumb
              aria-label="Reasoning effort"
              getAriaValueText={(_, v) => levels[v]?.label ?? ""}
              className="size-4 rounded-full border border-input bg-card dark:bg-foreground shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2"
            />
          </Slider.Track>
        </Slider.Control>
        <div aria-hidden className="grid auto-cols-fr grid-flow-col gap-1 text-center text-xs wrap-anywhere text-muted-foreground [&>span:first-child]:text-start [&>span:last-child]:text-end">
          {levels.map((level, i) => (
            <span key={level.label} className={i === index ? "font-medium text-foreground" : undefined}>{level.label}</span>
          ))}
        </div>
      </Slider.Root>
      <p className="mt-4 border-t pt-4 text-[13px] text-pretty">{levels[index]?.description}</p>
    </Card>
  );
}
