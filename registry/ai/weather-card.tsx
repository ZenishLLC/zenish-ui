"use client";
import { type ComponentProps, type ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type WeatherCardProps = Omit<ComponentProps<"div">, keyof WeatherCardData> & WeatherCardData;
type WeatherCardData = {
  place: string;
  temperature: string;
  condition: string;
  icon: ReactNode;
  forecast: { time: string; temperature: string; icon: ReactNode }[];
};
export function WeatherCard({ place, temperature, condition, icon, forecast, className, ...props }: WeatherCardProps) {
  return (
    <Card
      data-slot="weather-card"
      className={cn(
        "w-full max-w-md min-w-0 p-(--pad) text-sm tabular-nums wrap-anywhere",
        className,
      )}
      {...props}
    >
      <h3 className="flex items-center gap-1.5 font-medium">
        {place}
      </h3>
      <div className="mt-3 mb-6 flex items-center justify-between">
        <div>
          <div className="text-[40px]/12 font-medium tracking-tight">{temperature}</div>
          <p className="mt-1 text-[13px] text-muted-foreground">{condition}</p>
        </div>
        <span className="[&_svg]:max-h-18 [&_svg]:w-22">{icon}</span>
      </div>
      <div className="flex flex-wrap justify-between gap-2 border-t pt-4">
        {forecast.map((f) => (
          <div key={f.time} className="grid justify-items-center gap-2.5 text-sm [&_svg]:size-5">
            <span className="text-xs text-muted-foreground">{f.time}</span>
            {f.icon}
            {f.temperature}
          </div>
        ))}
      </div>
    </Card>
  );
}
