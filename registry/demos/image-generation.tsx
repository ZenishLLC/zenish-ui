import { ImageGeneration } from "@/components/ai/image-generation";
export default function ImageGenerationDemo() {
  return (
    <ImageGeneration prompt="Dusk over a quiet inlet, paper cutout">
      <svg viewBox="0 0 300 180" role="img" aria-label="Dusk over an inlet">
        <rect width="300" height="180" className="fill-brand/15" />
        <circle cx="195" cy="71" r="37" className="fill-card" />
        <path className="fill-brand/40" d="M0 55L130 120L300 80V180H0" />
        <path className="fill-primary" d="M0 105L140 143L300 55V180H0" />
        <path className="fill-tray" d="M0 150L300 127V180H0" />
        <path className="fill-brand/30" d="M0 150L300 127V180H0" />
      </svg>
    </ImageGeneration>
  );
}
