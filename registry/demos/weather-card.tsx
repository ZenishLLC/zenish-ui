"use client";
import { CloudSunIcon, SunIcon } from "lucide-react";
import { WeatherCard } from "@/components/ai/weather-card";
export default function WeatherCardDemo() {
  return (
    <WeatherCard
      place="Port Cove"
      temperature="18°C"
      condition="Clouds clearing"
      icon={<CloudSunIcon aria-label="Partly cloudy" />}
      forecast={["Now", "2 pm", "3 pm", "4 pm", "5 pm"].map((time, i) => ({
        time,
        temperature: [18, 19, 20, 20, 19][i] + "°",
        icon: i < 2 ? <CloudSunIcon aria-label="Partly cloudy" /> : <SunIcon aria-label="Sunny" />,
      }))}
    />
  );
}
