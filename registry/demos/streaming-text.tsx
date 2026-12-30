"use client";
import { Message } from "@/components/ai/message";
import { StreamingText } from "@/components/ai/streaming-text";
export default function StreamingTextDemo() {
  return (
    <div className="grid w-full max-w-sm gap-5">
      <Message author="user" text="Why is the gallery slow?" />
      <StreamingText
        lines={3}
        text="The slowest step is resizing the cover images. Moving that work to upload time will save about 420 ms per page."
      />
    </div>
  );
}
