"use client";
import { ModelPicker } from "@/components/ai/model-picker";
export default function ModelPickerDemo() {
  return (
    <ModelPicker
      defaultValue="large"
      models={[
        { id: "fast", name: "Fast", detail: "Short tasks · Low cost" },
        { id: "large", name: "Large", detail: "Complex reasoning · Higher cost" },
        { id: "local", name: "Local", detail: "On this device · Offline", disabled: true },
      ]}
    />
  );
}
