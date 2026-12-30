"use client";
import { type ComponentProps } from "react";
import { GaugeIcon } from "lucide-react";
import { useAgentValue } from "@/hooks/use-agent-value";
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
    <div data-slot="effort-slider" className={cn("w-full max-w-xs text-sm", className)} {...props}>
      <div className="flex items-center justify-between gap-2 font-medium">
        <span className="flex items-center gap-2">
          <GaugeIcon className="size-4" />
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
        <Slider.Control className="flex h-10 touch-none items-center">
          <Slider.Track className="relative h-1.5 w-full rounded-full bg-foreground/10">
            <Slider.Indicator className="h-full rounded-full bg-control" />
            <Slider.Thumb
              aria-label="Reasoning effort"
              getAriaValueText={(_, v) => levels[v]?.label ?? ""}
              className="size-4 rounded-full border border-input bg-card shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2"
            />
          </Slider.Track>
        </Slider.Control>
      </Slider.Root>
      <p className="text-[13px] text-muted-foreground">{levels[index]?.description}</p>
    </div>
  );
}
