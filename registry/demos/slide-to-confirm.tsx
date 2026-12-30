"use client";

import { SlideToConfirm } from "@/components/ui/slide-to-confirm";

export default function SlideToConfirmDemo() {
  return <SlideToConfirm label="Slide to pay $48.20" doneLabel="Payment sent" onConfirm={() => new Promise((resolve) => setTimeout(resolve, 1300))} />;
}
