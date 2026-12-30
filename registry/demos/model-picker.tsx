"use client";
import { Card } from "@/components/ui/card";
import { ModelPicker } from "@/components/ai/model-picker";
export default function ModelPickerDemo() {
  return (
    <Card className="w-full max-w-md gap-1 p-(--pad) text-sm">
      <h3 className="font-medium">Model for this conversation</h3>
      <ModelPicker
        inline
        defaultValue="large"
        models={[
          { id: "fast", name: "Fast", detail: "Short replies and quick edits" },
          { id: "large", name: "Large", detail: "Review code and longer documents" },
          { id: "local", name: "Local", detail: "Unavailable on this device", disabled: true },
        ]}
      />
    </Card>
  );
}
