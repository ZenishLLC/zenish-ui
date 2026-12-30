"use client";
import { ContextMeter } from "@/components/ai/context-meter";
export default function ContextMeterDemo() {
  return <ContextMeter used={84280} limit={128000} />;
}
