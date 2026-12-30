"use client";

import { useEffect, useState } from "react";
import { FileUpload, type UploadItem } from "@/components/ui/file-upload";

const start: UploadItem[] = [
  { id: "1", name: "lease-agreement.pdf", size: 1_840_000 },
  { id: "2", name: "floor-plan.png", size: 6_200_000, progress: 46 },
];

export default function FileUploadDemo() {
  const [items, setItems] = useState(start);
  const busy = items.some((item) => item.progress !== undefined);
  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(
      () => setItems((list) => list.map((item) => (item.progress === undefined ? item : item.progress >= 100 ? { ...item, progress: undefined } : { ...item, progress: Math.min(100, item.progress + 9) }))),
      500,
    );
    return () => clearInterval(timer);
  }, [busy]);
  return (
    <FileUpload
      className="max-w-88"
      items={items}
      accept="image/*,.pdf"
      maxSize={10_000_000}
      hint="Images or PDF, up to 10 MB each"
      onFiles={(files) => setItems((list) => [...list, ...files.map((file) => ({ id: `${file.name}-${file.lastModified}-${list.length}`, name: file.name, size: file.size, progress: 0 }))])}
      onRemove={(id) => setItems((list) => list.filter((item) => item.id !== id))}
    />
  );
}
