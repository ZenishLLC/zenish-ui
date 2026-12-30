import { ImageGeneration } from "@/components/ai/image-generation";
export default function ImageGenerationDemo() {
  return (
    <ImageGeneration prompt="Dusk over a quiet inlet, paper cutout">
      <svg viewBox="0 0 300 180" role="img" aria-label="Dusk over an inlet" className="w-full bg-card dark:bg-foreground">
        <rect width="300" height="180" className="fill-chart-3/25" />
        <circle cx="195" cy="62" r="32" className="fill-chart-4/80" />
        <path className="fill-chart-5/30" d="M0 81 48 55 99 74 129 62 191 90 245 66 300 71V104H0Z" />
        <path className="fill-chart-5/55" d="M0 48 82 83 128 87 163 98 218 83 300 47V104H0Z" />
        <path className="fill-chart-1/55" d="M0 99H300V180H0Z" />
        <path className="fill-chart-3/80" d="M155 99h81l-62 6h49l-33 5h-33l40-5h-52l44-3Z M153 117h48l-59 5h-22Z" />
        <g className="fill-[color-mix(in_oklab,var(--chart-5)_48%,var(--foreground))] dark:fill-[color-mix(in_oklab,var(--chart-5)_48%,var(--background))]">
          <path d="M0 63 60 90 107 101 0 106ZM300 52 253 82 211 97 240 108 184 121 300 140Z" />
          <path d="M0 117 83 128 124 145 200 160 300 143V180H0Z" />
          {[8, 20, 32, 45, 56, 71, 247, 263, 278, 289].map((x, i) => (
            <path key={x} transform={"translate(" + x + " " + (x > 200 ? 90 - (x - 247) / 2 : 70 + x / 3) + ") scale(" + (0.55 + (i % 3) * 0.25) + ")"} d="M0-24 8 6H-8Z" />
          ))}
          <path d="M104 37q4-2 8 2 2-5 7-5-5 2-7 8-4-5-8-5M122 29q3-1 6 1 2-3 5-3l-5 6Z" />
        </g>
      </svg>
    </ImageGeneration>
  );
}
