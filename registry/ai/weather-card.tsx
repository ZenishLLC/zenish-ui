"use client";
import { type ComponentProps, type ReactNode } from "react";
import { MapPinIcon } from "lucide-react";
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
    <div
      data-slot="weather-card"
      className={cn(
        "w-full max-w-sm min-w-0 rounded-2xl border bg-card p-4 text-sm shadow-sm wrap-anywhere tabular-nums",
        className,
      )}
      {...props}
    >
      <h3 className="flex items-center gap-1.5 font-medium">
        <MapPinIcon className="size-4" />
        {place}
      </h3>
      <div className="my-5 flex items-center justify-between">
        <div>
          <div className="text-4xl font-medium tracking-tight">{temperature}</div>
          <p className="mt-1 text-[13px] text-muted-foreground">{condition}</p>
        </div>
        <span className="pe-3 text-brand [&_svg]:size-14 [&_svg]:stroke-[1.25]">{icon}</span>
      </div>
      <div className="flex flex-wrap justify-between gap-2 border-t pt-4">
        {forecast.map((f) => (
          <div key={f.time} className="grid justify-items-center gap-2 text-[13px] [&_svg]:size-4">
            <span className="text-xs text-muted-foreground">{f.time}</span>
            {f.icon}
            {f.temperature}
          </div>
        ))}
      </div>
    </div>
  );
}
