"use client";
import { ConfidenceMeter } from "@/components/ai/confidence-meter";
export default function ConfidenceMeterDemo() {
  return <ConfidenceMeter score={0.82} reason="Four sources agree. The latest report has no publication date." />;
}
