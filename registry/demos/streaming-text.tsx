"use client";
import { StreamingText } from "@/components/ai/streaming-text";
export default function StreamingTextDemo() {
  return (
    <StreamingText
      lines={3}
      text="The slowest step is resizing the cover images. Moving that work to upload time will save about 420 ms per page."
    />
  );
}
