import { ProgressiveBlur } from "@/components/ui/progressive-blur";

export default function ProgressiveBlurDemo() {
  return (
    <figure className="relative isolate h-72 w-full max-w-72 overflow-hidden rounded-3xl shadow-lg">
      <svg viewBox="0 0 280 288" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
        <rect width="280" height="288" fill="color-mix(in oklab, var(--chart-3) 40%, white)" />
        <circle cx="196" cy="82" r="30" fill="white" />
        <path d="M0 150 70 88l50 44 58-60 102 96v120H0z" fill="color-mix(in oklab, var(--chart-4) 62%, white)" />
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={`M${i * 22 - 10} 288l14-${70 + ((i * 37) % 50)} 14 ${70 + ((i * 37) % 50)}z`} fill="color-mix(in oklab, var(--chart-5) 70%, black)" />
        ))}
      </svg>
      <ProgressiveBlur className="h-1/2" />
      <figcaption className="absolute inset-x-0 bottom-0 z-2 m-3 rounded-2xl bg-black/55 px-4 py-3 text-white">
        <span className="block font-medium">Cedar ravine</span>
        <span className="text-[13px]">First light, 6 October</span>
      </figcaption>
    </figure>
  );
}
