"use client";
import { type ComponentProps } from "react";
import { ImageIcon, DownloadIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type ImageGenerationProps = Omit<ComponentProps<"div">, keyof ImageGenerationData> & ImageGenerationData;
type ImageGenerationData = { prompt: string; src?: string; progress?: number; error?: string };
export function ImageGeneration({
  children,
  prompt,
  src,
  progress = 0,
  error,
  className,
  ...props
}: ImageGenerationProps) {
  const percent = Math.min(100, Math.max(0, Math.round(progress)));
  return (
    <Card
      data-slot="image-generation"
      className={cn(
        "w-full max-w-md min-w-0 overflow-hidden text-sm wrap-anywhere",
        className,
      )}
      {...props}
    >
      <div className="relative grid aspect-[5/3] place-items-center overflow-hidden bg-tray">
        {children ??
          (src ? (
            <img src={src} alt={prompt} className="absolute size-full object-cover" />
          ) : (
            <div role="status" className="grid justify-items-center gap-3 text-xs">
              <ImageIcon className="size-6 text-muted-foreground" />
              {error ?? (
                <>
                  Rendering {percent}%
                  <div className="h-1 w-32 overflow-hidden rounded-full bg-foreground/10">
                    <div className="h-full bg-brand transition-[width]" style={{ width: percent + "%" }} />
                  </div>
                </>
              )}
            </div>
          ))}
      </div>
      <div className="flex items-center justify-between gap-2 min-h-14 px-(--pad) py-2 text-[13px]">
        {prompt}
        {src && (
          <a href={src} download aria-label="Download image" className="rounded-lg p-2 hover:bg-accent">
            <DownloadIcon className="size-4" />
          </a>
        )}
      </div>
    </Card>
  );
}
