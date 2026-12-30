"use client";
import { WeatherCard } from "@/components/ai/weather-card";
function Sky({ cloudy = false }: { cloudy?: boolean }) {
  return (
    <svg viewBox="0 0 80 64" role="img" aria-label={cloudy ? "Partly cloudy" : "Sunny"}>
      <circle cx={cloudy ? 52 : 40} cy={cloudy ? 23 : 32} r={cloudy ? 20 : 27} className="fill-chart-3" />
      {cloudy && <path d="M16 59a13 13 0 0 1 0-26 18 18 0 0 1 35-2 14 14 0 1 1 3 28Z" className="fill-chart-2" />}
    </svg>
  );
}

export default function WeatherCardDemo() {
  return (
    <WeatherCard
      place="Port Cove"
      temperature="18°C"
      condition="Clouds clearing"
      icon={<Sky cloudy />}
      forecast={["Now", "2 pm", "3 pm", "4 pm", "5 pm"].map((time, i) => ({
        time,
        temperature: [18, 19, 20, 20, 19][i] + "°",
        icon: i < 2 ? <Sky cloudy /> : <Sky />,
      }))}
    />
  );
}
